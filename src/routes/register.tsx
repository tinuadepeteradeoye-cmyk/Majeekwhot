import { Link, createFileRoute } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})

function RegisterPage() {
  return (
    <section className="auth-layout">
      <div className="auth-card">
        <Brand />
        <span className="page-kicker">Make yourself at home</span>
        <h1>Join the table</h1>
        <p>
          Player registration is not connected yet. We’re building secure
          account services before collecting personal information.
        </p>
        <div className="service-panel">
          <span aria-hidden="true" className="service-icon">
            ✦
          </span>
          <div>
            <strong>Registration is not available yet</strong>
            No personal details have been requested or stored. Authentication
            and profiles are planned for phase 2.
          </div>
        </div>
        <div className="auth-links">
          <Link to="/">Back to MajeekWhot</Link>
          <Link to="/login">Login status</Link>
        </div>
      </div>
    </section>
  )
}
