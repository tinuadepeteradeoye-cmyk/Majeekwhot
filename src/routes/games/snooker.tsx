import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/games/snooker')({
  component: SnookerPage,
})

function SnookerPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">3D precision sport · phase 4</span>
      <h1>Snooker</h1>
      <p>
        Read the table, plan a route, and make every shot count in a carefully
        simulated game of snooker.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ◈
        </span>
        <div>
          <strong>Game is not playable yet</strong>
          The 3D table, physics, match rules, and opponents have not been
          implemented. No shots or match outcomes are being simulated.
        </div>
      </div>
      <p>
        <Link className="text-link" to="/games">
          ← Explore all games
        </Link>
      </p>
    </section>
  )
}
