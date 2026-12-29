import { useState } from 'react'
import { Notice } from '../components/ui.jsx'
import { login } from '../utils/api.js'
import AuthLayout from './AuthLayout.jsx'

function Login({ onLogin, onSignup, onForgot, note }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const data = await login(email, password)
      onLogin(data.role)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AuthLayout title="Log in" subtitle="Book courts, manage your venue or review new facilities.">
      {note && !error && <Notice className="mt-6">{note}</Notice>}
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <label className="label">
          Email
          <input type="email" required autoComplete="email" value={email} className="input"
            onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="label">
          Password
          <input type="password" required autoComplete="current-password" value={password} className="input"
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="button" onClick={onForgot} className="link -mt-2 block text-sm">Forgot password?</button>
        {error && <Notice tone="bad">{error}</Notice>}
        <button type="submit" className="btn btn-primary w-full">Log in</button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New here? <button type="button" onClick={onSignup} className="link">Sign up</button>
      </p>
    </AuthLayout>
  )
}

export default Login
