import { useEffect, useState } from "react";
import CourtLine from "../../components/CourtLine.jsx";
import Icon from "../../components/Icon.jsx";
import CourtForm from "../../components/owner/CourtForm.jsx";
import VenueForm from "../../components/owner/VenueForm.jsx";
import { button, card, plainButton } from "../../components/owner/styles.js";
import { EmptyState, Loader, Modal, Notice, PageTitle, StatusBadge } from "../../components/ui.jsx";
import {
  addCourt,
  addVenue,
  getOwnerVenue,
  getOwnerVenues,
  removeCourt,
  updateCourt,
  updateVenue,
} from "../../utils/api.js";

function OwnerVenues() {
  const [venues, setVenues] = useState(null); // null = still loading
  const [venueEdit, setVenueEdit] = useState(null); // venue id, or "new"
  const [courtEdit, setCourtEdit] = useState(null); // { venueId, courtId }, courtId null = new court
  const [courtError, setCourtError] = useState({ id: null, text: "" });
  const [removing, setRemoving] = useState(null); // court waiting for "Yes, remove"
  const [error, setError] = useState("");

  async function load() {
    try {
      const list = await getOwnerVenues();
      // The list has the area name, the details have the courts. Join them.
      const full = await Promise.all(
        list.map(async (v) => ({ ...v, ...(await getOwnerVenue(v.venueId)) })),
      );
      setVenues(full);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveVenue(data) {
    if (venueEdit === "new") await addVenue(data);
    else await updateVenue(venueEdit, data);
    setVenueEdit(null);
    await load();
  }

  async function saveCourt(data) {
    if (courtEdit.courtId) await updateCourt(courtEdit.courtId, data);
    else await addCourt(courtEdit.venueId, data);
    setCourtEdit(null);
    await load();
  }

  async function confirmRemove() {
    const court = removing;
    setRemoving(null);
    setCourtError({ id: null, text: "" });
    try {
      await removeCourt(court.courtId);
      await load();
    } catch (err) {
      setCourtError({ id: court.courtId, text: err.message });
    }
  }

  return (
    <>
      <PageTitle
        title="Venues &amp; Courts"
        action={
          <button type="button" onClick={() => setVenueEdit("new")} className={button}>
            <Icon name="plus" /> Add venue
          </button>
        }
      />

      {error && <Notice tone="bad" className="mt-6">{error}</Notice>}
      {!venues && !error && <Loader />}
      {venues?.length === 0 && venueEdit !== "new" && (
        <EmptyState icon="venue" title="You have no venues yet">
          Add your first one.
        </EmptyState>
      )}

      {venueEdit === "new" && (
        <div className={`${card} rise mt-6`}>
          <h2 className="mb-4 text-xl font-bold">Add venue</h2>
          <VenueForm onSave={saveVenue} onCancel={() => setVenueEdit(null)} />
        </div>
      )}

      {venues?.map((venue, i) => (
        <section key={venue.venueId} style={{ "--i": Math.min(i, 8) }} className={`${card} rise mt-5`}>
          {venueEdit === venue.venueId ? (
            <VenueForm venue={venue} onSave={saveVenue} onCancel={() => setVenueEdit(null)} />
          ) : (
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 basis-64">
                <h2 className="text-xl font-bold">{venue.venueName}</h2>
                <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
                  <Icon name="pin" className="mt-0.5 size-4" />
                  {venue.address}, {venue.area}, {venue.city}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={venue.approvalStatus} />
                <button type="button" onClick={() => setVenueEdit(venue.venueId)} className={plainButton}>
                  <Icon name="edit" /> Edit
                </button>
              </div>
              {venue.rejectionReason && (
                <Notice tone="bad" className="basis-full">Reason: {venue.rejectionReason}</Notice>
              )}
            </div>
          )}

          <ul className="mt-4 divide-y divide-line border-t border-line">
            {venue.courts.map((court) => (
              <li key={court.courtId} className="py-3">
                {courtEdit?.courtId === court.courtId ? (
                  <CourtForm court={court} onSave={saveCourt} onCancel={() => setCourtEdit(null)} />
                ) : (
                  <CourtLine court={court}>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${court.courtName}`}
                        className={plainButton}
                        onClick={() => setCourtEdit({ venueId: venue.venueId, courtId: court.courtId })}>
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${court.courtName}`}
                        onClick={() => setRemoving(court)}
                        className="btn btn-danger-quiet">
                        <Icon name="trash" /> Remove
                      </button>
                    </div>
                  </CourtLine>
                )}
                {courtError.id === court.courtId && (
                  <Notice tone="bad" className="mt-2">{courtError.text}</Notice>
                )}
              </li>
            ))}
          </ul>

          {courtEdit?.venueId === venue.venueId && courtEdit.courtId === null ? (
            <CourtForm onSave={saveCourt} onCancel={() => setCourtEdit(null)} />
          ) : (
            <button
              type="button"
              className={`${plainButton} mt-2`}
              onClick={() => setCourtEdit({ venueId: venue.venueId, courtId: null })}>
              <Icon name="plus" /> Add court
            </button>
          )}
        </section>
      ))}

      {removing && (
        <Modal title={`Remove ${removing.courtName}?`} onClose={() => setRemoving(null)}>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setRemoving(null)} className={plainButton}>Keep court</button>
            <button type="button" onClick={confirmRemove} className="btn btn-danger">Yes, remove</button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default OwnerVenues;
