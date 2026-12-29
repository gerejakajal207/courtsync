import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Notice } from '../components/ui.jsx'
import { login, signup } from '../utils/api.js'
import AuthLayout from './AuthLayout.jsx'

const EMPTY = { fullName: '', email: '', phone: '', password: '', confirm: '', role: 'user', businessName: '' }
const ROLES = [
  { id: 'user', label: 'Player', icon: 'badminton' },
  { id: 'owner', label: 'Facility owner', icon: 'venue' },
]

function Signup({ onLogin, onBack }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    if (form.password !== form.confirm) return setError('Passwords do not match')
    setError('')
    setBusy(true)
    try {
      await signup({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: form.role,
        businessName: form.businessName,
      })
      const data = await login(form.email.trim(), form.password) // log in straight away
      onLogin(data.role)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const field = (name, text, extra = {}, wide = false) => (
    <label className={`label ${wide ? 'sm:col-span-2' : ''}`}>
      {text}
      <input name={name} value={form[name]} onChange={change} required className="input" {...extra} />
    </label>
  )

  return (
    <AuthLayout title="Create your account" subtitle="One account to find courts or list your own.">
      <form onSubmit={submit} className="mt-7 grid gap-4 sm:grid-cols-2">
        <fieldset className="sm:col-span-2">
          <legend className="label">I am a</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-3">
            {ROLES.map((role) => (
              <label key={role.id}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-line px-3 text-sm font-semibold text-muted transition hover:border-court-300 has-checked:border-court-600 has-checked:bg-court-50 has-checked:text-court-700 has-focus-visible:ring-3 has-focus-visible:ring-court-200">
                <input type="radio" name="role" value={role.id} checked={form.role === role.id} onChange={change} className="sr-only" />
                <Icon name={role.icon} className="size-6" /> {role.label}
              </label>
            ))}
          </div>
        </fieldset>
        {field('fullName', 'Full name', { autoComplete: 'name' }, true)}
        {form.role === 'owner' && field('businessName', 'Business name', {}, true)}
        {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
        {field('phone', 'Phone number', { type: 'tel', maxLength: 10, autoComplete: 'tel-national' })}
        {field('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
        {field('confirm', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}
        {error && <Notice tone="bad" className="sm:col-span-2">{error}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-primary mt-1 sm:col-span-2">Sign up</button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already have an account? <button type="button" onClick={onBack} className="link">Log in</button>
      </p>
    </AuthLayout>
  )
}

export default Signup
