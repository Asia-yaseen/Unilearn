import { useEffect, useState, type FormEvent } from 'react'
import { AuthLayout } from './AuthLayout'

export function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Student')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>([])
  const [departmentId, setDepartmentId] = useState('')

  useEffect(() => {
    fetch('/api/departments').then(response => response.ok ? response.json() : []).then(setDepartments).catch(() => setDepartments([]))
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    setMessage('')
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ fullName, email, role, password, departmentId: role === 'Teacher' ? departmentId : undefined }),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Unable to create account.')
      }
      sessionStorage.setItem('unilearn:lastSignup', JSON.stringify(result.user))
      sessionStorage.setItem('unilearn:session', JSON.stringify(result.user))
      window.location.href = '/dashboard'
      setFullName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to create account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join UniLearn with your university role.">
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="signup-name">Full name</label>
        <input
          id="signup-name"
          name="fullName"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
        />

        <label htmlFor="signup-email">Email address</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@university.edu"
          required
        />

        <label htmlFor="signup-role">Role</label>
        <select id="signup-role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option>Student</option>
          <option>Teacher</option>
        </select>

        {role === 'Teacher' && (
          <>
            <label htmlFor="signup-department">Department</label>
            <select id="signup-department" value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} required>
              <option value="">Select a department</option>
              {departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
            </select>
          </>
        )}

        <label htmlFor="signup-password">Password</label>
        <div className="password-input-wrapper">
          <input
            id="signup-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="password-toggle-btn" title={showPassword ? "Hide password" : "Show password"}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {showPassword ? (
                <>
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18 18 0 0 1 11-8z" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </>
              ) : (
                <>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        </div>

        <label htmlFor="signup-confirm-password">Confirm password</label>
        <div className="password-input-wrapper">
          <input
            id="signup-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={8}
            required
          />
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="password-toggle-btn" title={showConfirmPassword ? "Hide password" : "Show password"}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {showConfirmPassword ? (
                <>
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18 18 0 0 1 11-8z" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </>
              ) : (
                <>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        </div>

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
        {message && <p className="form-message" role="status">{message}</p>}
      </form>
      <p className="auth-switch">Already have an account? <a href="/login">Sign in</a></p>
    </AuthLayout>
  )
}
