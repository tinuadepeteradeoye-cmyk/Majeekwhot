import { Link, createFileRoute } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  return (
    <section className="auth-layout">
      <div className="auth-card">
        <Brand />
        <span className="page-kicker">Welcome back</span>
        <h1>Log in</h1>
        <p>
          Secure sign-in is not connected yet. We’re building account
          registration and authentication before accepting any credentials.
        </p>
        <div className="service-panel">
          <span aria-hidden="true" className="service-icon">
            ✦
          </span>
          <div>
            <strong>Accounts are not available yet</strong>
            No login details have been requested or stored. Authentication is
            planned for phase 2.
          </div>
        </div>
        <div className="auth-links">
          <Link to="/">Back to MajeekWhot</Link>
          <Link to="/register">Registration status</Link>
        </div>
      </div>
    </section>
  )
}
