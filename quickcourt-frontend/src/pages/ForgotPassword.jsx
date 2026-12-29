import { useState } from 'react'
import { Notice } from '../components/ui.jsx'
import { resetPassword, sendResetCode } from '../utils/api.js'
import AuthLayout from './AuthLayout.jsx'

// Step 1 asks for the email, step 2 for the code and a new password.
function ForgotPassword({ onBack }) {
  const [step, setStep] = useState('email') // email, code or done
  const [email, setEmail] = useState('')
  const [form, setForm] = useState({ code: '', password: '', confirm: '' })
  const [note, setNote] = useState(null) // { tone, text }
  const [busy, setBusy] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function run(action) {
    setNote(null)
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setNote({ tone: 'bad', text: err.message })
    }
    setBusy(false)
  }

  // The same answer whether or not the email has an account, so nobody can use this to look up accounts.
  const sendCode = () => run(async () => {
    await sendResetCode(email.trim())
    setStep('code')
    setNote({ tone: 'info', text: `If ${email.trim()} has an account, a 6-digit code is on its way. It works for 10 minutes. You can ask for a new one after a minute.` })
  })

  function submit(e) {
    e.preventDefault()
    if (step === 'email') return sendCode()
    if (form.password !== form.confirm) return setNote({ tone: 'bad', text: 'Passwords do not match' })
    return run(async () => {
      await resetPassword(email.trim(), form.code, form.password)
      setStep('done')
    })
  }

  if (step === 'done') {
    return (
      <AuthLayout title="Password changed" subtitle="You can now log in with your new password.">
        <button type="button" onClick={onBack} className="btn btn-primary mt-7 w-full">Go to log in</button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Forgot password"
      subtitle={step === 'email' ? 'Enter your email and we will send you a code.' : 'Enter the code and choose a new password.'}>
      <form onSubmit={submit} className="mt-7 space-y-5">
        {note && <Notice tone={note.tone}>{note.text}</Notice>}
        {step === 'email' ? (
          <label className="label">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </label>
        ) : (
          <>
            <label className="label">
              6-digit code
              <input name="code" value={form.code} onChange={change} required inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
                title="The 6 numbers from the message" autoComplete="one-time-code" autoFocus
                className="input text-center text-xl font-bold tracking-[0.4em] tabular-nums sm:text-xl" />
            </label>
            <label className="label">
              New password
              <input type="password" name="password" value={form.password} onChange={change} required autoComplete="new-password" className="input" />
              <span className="mt-1.5 block text-xs font-normal text-muted">At least 8 characters, with a letter and a number.</span>
            </label>
            <label className="label">
              Confirm new password
              <input type="password" name="confirm" value={form.confirm} onChange={change} required autoComplete="new-password" className="input" />
            </label>
          </>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          {step === 'email' ? 'Send code' : 'Change password'}
        </button>
      </form>
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm">
        <button type="button" onClick={onBack} className="link">Back to log in</button>
        {step === 'code' && <button type="button" onClick={sendCode} disabled={busy} className="link">Send a new code</button>}
      </div>
    </AuthLayout>
  )
}

export default ForgotPassword
