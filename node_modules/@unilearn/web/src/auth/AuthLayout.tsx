import type { ReactNode } from 'react'
import './Auth.css'

type AuthLayoutProps = {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <section className="auth-brand" aria-label="About UniLearn">
        <a className="brand-mark" href="/">UniLearn</a>
        <div>
          <p className="eyebrow">University learning platform</p>
          <h1>Learn, teach, and grow together.</h1>
          <p>Access courses, resources, assessments, and academic progress in one place.</p>
          <div className="brand-proof" aria-label="UniLearn highlights">
            <div><strong>20+</strong><span>Learning modules</span></div>
            <div><strong>3 roles</strong><span>Connected campus</span></div>
          </div>
        </div>
        <p className="brand-footer">Trusted academic workspace for your university community.</p>
      </section>
      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-card">
          <p className="mobile-brand">UniLearn</p>
          <h2 id="auth-title">{title}</h2>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  )
}
