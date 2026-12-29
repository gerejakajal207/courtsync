import { useEffect, useState } from "react";
import { getSports } from "../../utils/api.js";
import { HOURS } from "../../utils/rules.js";
import { button, input, label, plainButton } from "./styles.js";

// With a "court" the form edits it. Without one, it adds a new court.
function CourtForm({ court, onSave, onCancel }) {
  console.log("court", court);
  const [form, setForm] = useState({
    courtName: court?.courtName || "",
    sportId: court?.sportId || "",
    pricePerHour: court?.pricePerHour || "",
    openTime: court?.openTime || "06:00",
    closeTime: court?.closeTime || "22:00",
  });
  const [sports, setSports] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSports()
      .then(setSports)
      .catch((err) => setError(err.message));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSave({
        ...form,
        sportId: Number(form.sportId),
        pricePerHour: Number(form.pricePerHour),
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mt-3 grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
      <label className={label}>
        Court name
        <input
          name="courtName"
          value={form.courtName}
          onChange={change}
          className={input}
          required
        />
      </label>
      <label className={label}>
        Sport
        <select
          name="sportId"
          value={form.sportId}
          onChange={change}
          className={input}
          required>
          <option value="">Select a sport</option>
          {sports.map((s) => (
            <option key={s.sportId} value={s.sportId}>
              {s.sportName}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Price per hour (₹)
        <input
          type="number"
          min="1"
          name="pricePerHour"
          value={form.pricePerHour}
          onChange={change}
          className={input}
          required
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Opens
          <select
            name="openTime"
            value={form.openTime}
            onChange={change}
            className={input}>
            {HOURS.map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Closes
          <select
            name="closeTime"
            value={form.closeTime}
            onChange={change}
            className={input}>
            {HOURS.map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={busy} className={button}>
          Save court
        </button>
        <button type="button" onClick={onCancel} className={plainButton}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default CourtForm;
