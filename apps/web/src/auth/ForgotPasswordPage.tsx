import { useState, type FormEvent } from 'react'
import { AuthLayout } from './AuthLayout'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [token, setToken] = useState(() => new URLSearchParams(window.location.search).get('token') || '')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')


  async function requestReset(event: FormEvent) {
    event.preventDefault()
    const response = await fetch('/api/auth/password-reset/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      setMessage(result.message || 'Unable to request a password reset.')
      return
    }
    setMessage('If the account exists, password reset instructions are available.')
  }

  async function resetPassword(event: FormEvent) {
    event.preventDefault()
    const response = await fetch('/api/auth/password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token, password }),
    })
    const result = await response.json().catch(() => ({}))
    setMessage(result.message || (response.ok ? 'Password reset successfully.' : 'Unable to reset password.'))
    if (response.ok) window.location.href = '/login'
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Request and complete a secure password reset.">
      <form className="auth-form" onSubmit={requestReset}>
        <label htmlFor="reset-email">Email address</label>
        <input id="reset-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required />
        <button className="primary-button" type="submit">Request reset</button>
      </form>
      <form className="auth-form" onSubmit={resetPassword}>
        <label htmlFor="reset-token">Reset token</label>
        <input id="reset-token" value={token} onChange={event => setToken(event.target.value)} required />
        <label htmlFor="reset-password">New password</label>
        <input id="reset-password" type="password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} required />
        <button className="primary-button" type="submit">Reset password</button>
      </form>
      {message && <p className="form-message" role="status">{message}</p>}
      <p className="auth-switch"><a href="/login">Back to sign in</a></p>
    </AuthLayout>
  )
}
