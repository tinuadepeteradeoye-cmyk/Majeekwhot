import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">Player hub</span>
      <h1>Your table, your games.</h1>
      <p>
        A personal dashboard will be available after secure sign-in and player
        profiles are connected. This page does not display sample balances,
        fabricated match history, or invented player statistics.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ✦
        </span>
        <div>
          <strong>Player services are not live yet</strong>
          Authentication, match history, notifications, and virtual wallet
          services remain unimplemented.
        </div>
      </div>
      <p>
        <Link className="text-link" to="/games">
          Explore the games <span aria-hidden="true">→</span>
        </Link>
      </p>
      <p>
        <Link className="text-link" to="/wallet">
          Payment availability <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  )
}
