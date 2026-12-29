import { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import { CourtSlots, SlotLegend } from "../components/SlotGrid.jsx";
import { Loader, Modal, Notice } from "../components/ui.jsx";
import { photosOf } from "../data/venues.js";
import { getSlots, getVenue, holdSlot, payBooking } from "../utils/api.js";
import { formatDate, formatHours, formatMoney } from "../utils/bookings.js";
import { dateFromToday, freeSlotsFrom } from "../utils/rules.js";
import { NotFound } from "./StatusPage.jsx";

const hourText = (n) => (n === 1 ? "1 hour" : `${n} hours`);

function VenueDetails({ id, savedIds, onToggleSave }) {
  const [venue, setVenue] = useState(null);
  const [pageError, setPageError] = useState(null); // { status, message }
  const [photo, setPhoto] = useState(0); // which picture is large
  const [date, setDate] = useState(dateFromToday(1));
  const [grid, setGrid] = useState([]);
  const [refresh, setRefresh] = useState(0); // add 1 to load the slots again
  const [selected, setSelected] = useState(null); // { court, startTime, endTime } the player wants
  const [hold, setHold] = useState(null); // { reservationId, amount, endsAt }
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState(""); // the WhatsApp text, empty until a booking is paid

  useEffect(() => {
    getVenue(id)
      .then(setVenue)
      .catch(setPageError);
  }, [id]);

  // Load the slots now, then again every 5 seconds, so other players' bookings appear.
  useEffect(() => {
    if (!date) return;
    let old = false;
    const load = () =>
      getSlots(id, date)
        .then((data) => {
          if (!old) setGrid(data);
        })
        .catch((err) => {
          if (!old) setError(err.message);
        });
    load();
    const timer = setInterval(load, 5000);
    return () => {
      old = true;
      clearInterval(timer);
    };
  }, [id, date, refresh]);

  // Countdown while the slot is held.
  useEffect(() => {
    if (!hold) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.round((hold.endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        setHold(null);
        setSelected(null);
        setError("Your hold has expired. Please choose the slot again.");
        setRefresh((n) => n + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [hold]);

  function chooseSlot(court, slot) {
    setError("");
    setBooked("");
    setSelected({ court, startTime: slot.startTime, endTime: slot.endTime });
  }

  function closePopup() {
    setSelected(null);
    setHold(null);
  }

  // The free hours in a row from the chosen start. Each one is a possible end time.
  // The grid refreshes while the popup is open, so this shrinks if someone takes a later hour.
  const openCourt = selected && !hold && grid.find((c) => c.courtId === selected.court.courtId);
  const lengths = openCourt ? freeSlotsFrom(openCourt.slots, selected.startTime) : [];
  const stillFree = lengths.length === 0 || lengths.some((s) => s.endTime === selected.endTime);
  const endTime = stillFree ? selected?.endTime : lengths.at(-1).endTime;
  const hours = selected ? parseInt(endTime) - parseInt(selected.startTime) : 0;

  async function startPayment() {
    setBusy(true);
    setSelected({ ...selected, endTime }); // keep this length while the slot is held
    try {
      const data = await holdSlot({
        courtId: selected.court.courtId,
        date,
        startTime: selected.startTime,
        endTime,
      });
      setSecondsLeft(data.holdSeconds);
      setHold({ ...data, endsAt: Date.now() + data.holdSeconds * 1000 });
    } catch (err) {
      setError(err.message); // for example "Slot just taken"
      closePopup();
    }
    setRefresh((n) => n + 1);
    setBusy(false);
  }

  async function pay() {
    setBusy(true);
    try {
      await payBooking(hold.reservationId);
      setBooked(
        `CourtSync booking confirmed!\n${venue.venueName}, ${selected.court.courtName}\n` +
          `${date}, ${selected.startTime} to ${selected.endTime}\n` +
          `Amount: ₹${hold.amount}\nBooking ID: ${hold.reservationId}\n${venue.address}`,
      );
      setError("");
    } catch (err) {
      setError(err.message);
    }
    closePopup();
    setRefresh((n) => n + 1);
    setBusy(false);
  }

  // 404: no such venue. 400: the address has something that isn't a venue number.
  if (pageError?.status === 404 || pageError?.status === 400) {
    return (
      <NotFound
        home="home"
        message="This venue is not available. It may have been removed, or the address may be mistyped."
      />
    );
  }
  if (pageError) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <Notice tone="bad">{pageError.message}</Notice>
        <a href="#home" className="link mt-5 inline-block">
          Back to Home
        </a>
      </main>
    );
  }
  if (!venue) return <Loader />;

  const sports = [...new Set(venue.courts.map((c) => c.sport))];
  const photos = photosOf({
    id,
    photos: venue.photoUrls,
    sport: [...sports].sort()[0] || "Badminton",
  });
  const saved = savedIds.includes(id);
  const priceOf = (courtId) =>
    venue.courts.find((c) => c.courtId === courtId)?.pricePerHour;
  const clock = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const day = date && formatDate({ date, startTime: "00:00" });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <a
        href="#home"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-court-600">
        <Icon name="back" /> Back to venues
      </a>

      <div className="panel mt-2 grid overflow-hidden md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <img
          key={photo}
          src={photos[photo]}
          alt={`${venue.venueName}, view ${photo + 1}`}
          className="rise aspect-[16/10] size-full bg-court-100 object-cover"
        />
        <div className="flex flex-col gap-6 p-5 sm:p-7">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{venue.venueName}</h1>
            <p className="mt-2 text-muted">
              {venue.area}, {venue.city}
            </p>
            {venue.description && <p className="mt-4 text-sm">{venue.description}</p>}
          </div>
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => onToggleSave(id)}
            className="btn btn-quiet self-start">
            <Icon name="heart" filled={saved} className={saved ? "text-red-600" : ""} />
            {saved ? "Saved" : "Save"}
          </button>
          {photos.length > 1 && (
            <div className="mt-auto flex flex-wrap gap-3">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={i === photo}
                  onClick={() => setPhoto(i)}
                  className={`w-24 overflow-hidden rounded-xl border-3 transition ${i === photo ? "border-court-600" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="panel p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="display text-2xl font-bold">Book a slot</h2>
              <p className="mt-1 text-sm text-muted">Pick a start time, then choose how many hours.</p>
            </div>
            <label className="label">
              Date
              <input
                type="date"
                min={dateFromToday(0)}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setGrid([]);
                  setError("");
                  setBooked("");
                }}
                className="input"
              />
            </label>
          </div>

          {error && (
            <Notice tone="bad" className="mt-4">
              {error}
            </Notice>
          )}
          {booked && (
            <Notice tone="good" className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>
                  Booking confirmed.{" "}
                  <a href="#bookings" className="underline">
                    See My Bookings
                  </a>
                </p>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(booked)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary">
                  <Icon name="share" /> Share on WhatsApp
                </a>
              </div>
            </Notice>
          )}

          <div className="my-5 border-y border-line py-3">
            <SlotLegend kinds={["available", "booked", "blocked", "past"]} />
          </div>

          <div>
          {grid.map((court) => (
            <CourtSlots
              key={court.courtId}
              court={court}
              info={
                priceOf(court.courtId) != null &&
                `${formatMoney(priceOf(court.courtId))}/hour`
              }
              onChoose={chooseSlot}
            />
          ))}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="panel p-5">
            <h2 className="text-lg font-bold">Location</h2>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.venueName}, ${venue.address}`)}`}
              target="_blank"
              rel="noreferrer"
              className="group mt-2 flex items-start gap-2 text-sm text-muted hover:text-court-600">
              <Icon name="pin" className="size-5 text-court-600" />
              <span>
                {venue.address}
                <span className="mt-1 flex items-center gap-1 font-semibold text-court-600">
                  Open in Google Maps <Icon name="external" className="size-4" />
                </span>
              </span>
            </a>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">Courts</h2>
            <ul className="mt-1 divide-y divide-line">
              {venue.courts.map((c) => (
                <li key={c.courtId} className="py-3 text-sm last:pb-0">
                  <p className="flex justify-between gap-3 font-semibold">
                    <span>{c.courtName}</span>
                    <span className="whitespace-nowrap">
                      {formatMoney(c.pricePerHour)}/hour
                    </span>
                  </p>
                  <p className="mt-0.5 text-muted">{c.sport}</p>
                  <p className="text-muted">{formatHours(c.openTime, c.closeTime)}</p>
                </li>
              ))}
            </ul>
          </section>

          {venue.amenities.length > 0 && (
            <section className="panel p-5">
              <h2 className="text-lg font-bold">Facilities</h2>
              <ul className="mt-3 space-y-2">
                {venue.amenities.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <Icon name="check" className="size-4 text-turf-600" /> {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {selected && (
        <Modal
          title={hold ? "Confirm payment" : "Book this court?"}
          onClose={closePopup}
          locked={busy}>
          {lengths.length > 1 && (
            <fieldset className="mt-4">
              <legend className="label">How long do you want to play?</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {lengths.map((s, i) => (
                  <button
                    key={s.endTime}
                    type="button"
                    disabled={busy}
                    aria-pressed={s.endTime === endTime}
                    onClick={() => setSelected({ ...selected, endTime: s.endTime })}
                    className={`btn px-2 ${s.endTime === endTime ? "btn-primary" : "btn-quiet"}`}>
                    {hourText(i + 1)}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div className="mt-4 rounded-xl bg-court-50 p-4">
            <p className="font-semibold">
              {venue.venueName}, {selected.court.courtName}
            </p>
            <p className="mt-1 text-sm text-muted">
              {day}
              <br />
              {formatHours(selected.startTime, endTime)}, {hourText(hours)}
            </p>
            <p className="display mt-3 text-3xl font-bold">
              {formatMoney(hold ? hold.amount : priceOf(selected.court.courtId) * hours)}
            </p>
          </div>
          {hold && (
            <div className="mt-4 text-sm text-muted">
              <p className="flex items-center gap-2">
                <Icon name="clock" /> Slot held for{" "}
                <strong className="text-base text-ink tabular-nums">{clock}</strong>
              </p>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-200">
                <span
                  className="block h-full rounded-full bg-court-600 transition-[width] duration-1000 ease-linear"
                  style={{ width: `${(secondsLeft / hold.holdSeconds) * 100}%` }}
                />
              </span>
              <p className="mt-3">This is a demo payment, so no money is charged.</p>
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={closePopup} disabled={busy} className="btn btn-quiet">
              Close
            </button>
            {hold ? (
              <button type="button" onClick={pay} disabled={busy} className="btn btn-primary">
                Pay {formatMoney(hold.amount)}
              </button>
            ) : (
              <button type="button" onClick={startPayment} disabled={busy} className="btn btn-primary">
                Continue to payment
              </button>
            )}
          </div>
        </Modal>
      )}
    </main>
  );
}

export default VenueDetails;
