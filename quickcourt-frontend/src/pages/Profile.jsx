import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Loader, Notice, PageTitle } from '../components/ui.jsx'
import { changePassword, getProfile, updateProfile } from '../utils/api.js'

// The account page, the same for players, owners and admins.
const ROLES = { user: 'Player', owner: 'Facility owner', admin: 'Admin' }
const NO_PASSWORDS = { current: '', next: '', confirm: '' }

function DetailsForm({ profile, onSaved }) {
  const [form, setForm] = useState(profile)
  const [note, setNote] = useState(null) // { tone, text }
  const [busy, setBusy] = useState(false)

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setNote(null)
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const changes = { fullName: form.fullName, phone: form.phone, businessName: form.businessName }
      await updateProfile(changes)
      onSaved(changes)
      setNote({ tone: 'good', text: 'Profile saved.' })
    } catch (err) {
      setNote({ tone: 'bad', text: err.message })
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="panel space-y-5 p-6">
      <h2 className="text-lg font-bold">Your details</h2>
      <label className="label">
        Full name
        <input name="fullName" value={form.fullName} onChange={change} required autoComplete="name" className="input" />
      </label>
      {profile.role === 'owner' && (
        <label className="label">
          Business name
          <input name="businessName" value={form.businessName || ''} onChange={change} required autoComplete="organization" className="input" />
        </label>
      )}
      <label className="label">
        Phone number
        <input type="tel" name="phone" value={form.phone} onChange={change} required maxLength={10} autoComplete="tel-national" className="input" />
      </label>
      <label className="label">
        Email
        <input type="email" value={profile.email} readOnly aria-describedby="email-note" className="input bg-slate-100 text-muted" />
        <span id="email-note" className="mt-1.5 block text-xs font-normal text-muted">You log in with this email, so it can&apos;t be changed.</span>
      </label>
      {note && <Notice tone={note.tone}>{note.text}</Notice>}
      <button type="submit" disabled={busy} className="btn btn-primary">Save changes</button>
    </form>
  )
}

function PasswordForm() {
  const [form, setForm] = useState(NO_PASSWORDS)
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (form.next !== form.confirm) return setNote({ tone: 'bad', text: 'Passwords do not match' })
    setBusy(true)
    try {
      await changePassword(form.current, form.next)
      setForm(NO_PASSWORDS)
      setNote({ tone: 'good', text: 'Password changed.' })
    } catch (err) {
      setNote({ tone: 'bad', text: err.message })
    }
    setBusy(false)
  }

  const field = (name, label, autoComplete) => (
    <label className="label">
      {label}
      <input type="password" value={form[name]} required autoComplete={autoComplete} className="input"
        onChange={(e) => { setForm({ ...form, [name]: e.target.value }); setNote(null) }} />
    </label>
  )

  return (
    <form onSubmit={submit} className="panel space-y-5 p-6">
      <h2 className="text-lg font-bold">Change password</h2>
      {field('current', 'Current password', 'current-password')}
      {field('next', 'New password', 'new-password')}
      <p className="-mt-3 text-xs text-muted">At least 8 characters, with a letter and a number.</p>
      {field('confirm', 'Confirm new password', 'new-password')}
      {note && <Notice tone={note.tone}>{note.text}</Notice>}
      <button type="submit" disabled={busy} className="btn btn-primary">Change password</button>
    </form>
  )
}

function Profile() {
  const [profile, setProfile] = useState(null) // null = still loading
  const [error, setError] = useState('')

  useEffect(() => {
    getProfile().then(setProfile).catch((err) => setError(err.message))
  }, [])

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Profile" />
      {error && <Notice tone="bad" className="mt-6">{error}</Notice>}
      {!profile && !error && <Loader />}
      {profile && (
        <div className="rise mt-6">
          <section className="flex items-center gap-4 rounded-2xl bg-court-600 p-6 text-white">
            <span aria-hidden="true" className="display grid size-16 shrink-0 place-items-center rounded-full bg-white text-2xl font-bold text-court-700">
              {profile.fullName.trim()[0]?.toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{profile.fullName}</p>
              <p className="truncate text-sm text-court-100">{profile.email}</p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold">
                <Icon name={profile.role === 'owner' ? 'venue' : profile.role === 'admin' ? 'shield' : 'user'} className="size-4" />
                {ROLES[profile.role]}
              </p>
            </div>
          </section>
          <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
            <DetailsForm profile={profile} onSaved={(changes) => setProfile((old) => ({ ...old, ...changes }))} />
            <PasswordForm />
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
