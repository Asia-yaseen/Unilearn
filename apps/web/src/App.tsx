import './App.css'
import { useEffect, useState } from 'react'
import { LoginPage } from './auth/LoginPage'
import { SignupPage } from './auth/SignupPage'
import { ForgotPasswordPage } from './auth/ForgotPasswordPage'
import { StudentPortal } from './portal/StudentPortal'
import { AdminDashboard } from './portal/AdminDashboard'
import { TeacherDashboard } from './portal/TeacherDashboard'

function App() {
  const path = window.location.pathname

  if (path === '/login') {
    return <LoginPage />
  }

  if (path === '/signup') {
    return <SignupPage />
  }

  if (path === '/forgot-password') {
    return <ForgotPasswordPage />
  }

  if (path === '/dashboard' || path.startsWith('/student/')) {
    return <AuthenticatedDashboard studentPath={path.startsWith('/student/')} />
  }

  return (
    <main className="app-shell">
      <nav className="landing-nav" aria-label="Primary navigation">
        <a className="landing-brand" href="/">
          <span>U</span>
          UniLearn
        </a>
        <div className="landing-nav-actions">
          <a className="nav-login" href="/login">Sign in</a>
          <a className="nav-signup" href="/signup">Create account</a>
        </div>
      </nav>

      <section className="landing-hero" aria-labelledby="welcome-title">
        <div className="landing-copy">
          <p className="eyebrow"><span></span> University learning platform</p>
          <h1 id="welcome-title">Your university experience, <em>connected.</em></h1>
          <p className="landing-description">Learn, collaborate, submit coursework, and follow your academic progress from one simple and professional workspace.</p>
          <div className="welcome-actions">
            <a className="primary-link" href="/login">Sign in to UniLearn <span aria-hidden="true">→</span></a>
            <a className="secondary-link" href="/signup">Create an account</a>
          </div>
          <div className="trust-line">
            <span className="trust-avatars" aria-hidden="true"><b>A</b><b>T</b><b>S</b></span>
            <p><strong>Built for every role</strong><span>Administrators, teachers, and students</span></p>
          </div>
        </div>

        <div className="landing-preview" aria-label="UniLearn dashboard preview">
          <div className="preview-glow"></div>
          <div className="preview-window">
            <div className="preview-topbar">
              <div><i></i><i></i><i></i></div>
              <span>Student workspace</span>
            </div>
            <div className="preview-body">
              <aside>
                <strong>UL</strong>
                <span className="preview-nav active"></span>
                <span className="preview-nav"></span>
                <span className="preview-nav"></span>
                <span className="preview-nav"></span>
              </aside>
              <div className="preview-content">
                <div className="preview-heading"><div><small>Overview</small><strong>Welcome back, Student</strong></div><b>AS</b></div>
                <div className="preview-courses">
                  <article><span className="course-icon blue">CS</span><div><small>Computer Science</small><strong>Web Development</strong></div><i>72%</i></article>
                  <article><span className="course-icon green">DB</span><div><small>Database Systems</small><strong>PostgreSQL Basics</strong></div><i>58%</i></article>
                  <article><span className="course-icon orange">UX</span><div><small>User Experience</small><strong>Design Foundations</strong></div><i>84%</i></article>
                </div>
                <div className="preview-activity">
                  <div><small>Upcoming assignment</small><strong>Interface Design Project</strong><span>Due this Friday</span></div>
                  <div className="activity-chart"><i></i><i></i><i></i><i></i><i></i><i></i></div>
                </div>
              </div>
            </div>
          </div>
          <div className="floating-card floating-progress"><span>Academic progress</span><strong>78%</strong><div><i></i></div></div>
          <div className="floating-card floating-message"><b>✓</b><p><strong>Assignment submitted</strong><span>Web Development</span></p></div>
        </div>
      </section>

      <section className="landing-features" aria-label="UniLearn features">
        <article><span>01</span><div><strong>Learn anywhere</strong><p>Keep courses and resources within reach.</p></div></article>
        <article><span>02</span><div><strong>Stay on track</strong><p>Follow deadlines, attendance, and progress.</p></div></article>
        <article><span>03</span><div><strong>Connect easily</strong><p>Communicate with your university community.</p></div></article>
      </section>
    </main>
  )
}

function AuthenticatedDashboard({ studentPath }: { studentPath: boolean }) {
  const [status, setStatus] = useState<'loading' | 'student' | 'teacher' | 'admin' | 'denied'>('loading')

  useEffect(() => {
    fetch('/api/auth/session', { credentials: 'include' })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!result?.user) {
          window.location.href = '/login'
          return
        }
        sessionStorage.setItem('unilearn:session', JSON.stringify(result.user))
        const roles = result.user.roles || []
        if (roles.some((role: string) => /^(admin|administrator)$/i.test(role))) setStatus('admin')
        else if (roles.some((role: string) => /^teacher$/i.test(role))) setStatus('teacher')
        else if (roles.some((role: string) => /^student$/i.test(role))) setStatus('student')
        else setStatus('denied')
      })
      .catch(() => { window.location.href = '/login' })
  }, [])

  if (status === 'loading') return <main className="app-shell"><p>Verifying your session...</p></main>
  if (status === 'denied') return <main className="app-shell"><p>You do not have an authorized LMS role.</p></main>
  if (status === 'admin') return <AdminDashboard />
  if (status === 'teacher') return <TeacherDashboard />
  if (status === 'student') return <StudentPortal />
  if (studentPath) return <StudentPortal />
  return <StudentPortal />
}

export default App
