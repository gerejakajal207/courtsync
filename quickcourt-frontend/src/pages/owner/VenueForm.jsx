import { useEffect, useState } from 'react'
import { getAmenities, getAreas, getCities } from '../../utils/api.js'
import { button, input, label, plainButton } from './styles.js'

// With a "venue" the form edits it. Without one, it adds a new venue.
function VenueForm({ venue, onSave, onCancel }) {
  const [form, setForm] = useState({
    venueName: venue?.venueName || '',
    address: venue?.address || '',
    description: venue?.description || '',
    cityName: venue?.city || '',
    areaName: venue?.area || '',
    photoUrl: venue?.photoUrls?.[0] || '',
  })
  const [amenityIds, setAmenityIds] = useState(venue?.amenityIds || [])
  const [cities, setCities] = useState([])
  const [areas, setAreas] = useState([]) // suggestions for the typed city
  const [amenities, setAmenities] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getCities(), getAmenities()])
      .then(([c, a]) => { setCities(c); setAmenities(a) })
      .catch((err) => setError(err.message))
  }, [])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // If the typed city is one we know, suggest its areas.
  async function changeCity(e) {
    const cityName = e.target.value
    setForm({ ...form, cityName, areaName: '' })
    setAreas([])
    const city = cities.find((c) => c.cityName.toLowerCase() === cityName.trim().toLowerCase())
    if (!city) return
    try {
      setAreas(await getAreas(city.cityId))
    } catch (err) {
      setError(err.message)
    }
  }

  function toggleAmenity(id) {
    setAmenityIds(amenityIds.includes(id) ? amenityIds.filter((x) => x !== id) : [...amenityIds, id])
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const otherPhotos = venue?.photoUrls?.slice(1) || [] // the form edits only the first photo
      await onSave({
        venueName: form.venueName,
        address: form.address,
        description: form.description,
        cityName: form.cityName,
        areaName: form.areaName,
        amenityIds,
        photoUrls: form.photoUrl ? [form.photoUrl, ...otherPhotos] : otherPhotos,
      })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className={label}>Venue name
        <input name="venueName" value={form.venueName} onChange={change} className={input} required />
      </label>
      <label className={label}>Address
        <input name="address" value={form.address} onChange={change} className={input} required />
      </label>
      <label className={label}>City
        <input list="city-options" value={form.cityName} onChange={changeCity} className={input}
          placeholder="Choose or type a city" autoComplete="off" required />
        <datalist id="city-options">
          {cities.map((c) => <option key={c.cityId} value={c.cityName} />)}
        </datalist>
      </label>
      <label className={label}>Area
        <input name="areaName" list="area-options" value={form.areaName} onChange={change} className={input}
          placeholder="Choose or type an area" autoComplete="off" required />
        <datalist id="area-options">
          {areas.map((a) => <option key={a.areaId} value={a.areaName} />)}
        </datalist>
      </label>
      <label className={`${label} sm:col-span-2`}>Description
        <input name="description" value={form.description} onChange={change} className={input} />
      </label>
      <label className={`${label} sm:col-span-2`}>Photo link (optional)
        <input type="url" name="photoUrl" value={form.photoUrl} onChange={change} className={input} />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className={label}>Amenities</legend>
        <div className="mt-1 flex flex-wrap gap-4">
          {amenities.map((a) => (
            <label key={a.amenityId} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={amenityIds.includes(a.amenityId)}
                onChange={() => toggleAmenity(a.amenityId)} />
              {a.amenityName}
            </label>
          ))}
        </div>
      </fieldset>
      {venue?.approvalStatus === 'rejected' && (
        <p className="text-sm text-amber-800 sm:col-span-2">Saving sends this venue back to the admin for approval.</p>
      )}
      {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={busy} className={button}>Save venue</button>
        <button type="button" onClick={onCancel} className={plainButton}>Cancel</button>
      </div>
    </form>
  )
}

export default VenueForm