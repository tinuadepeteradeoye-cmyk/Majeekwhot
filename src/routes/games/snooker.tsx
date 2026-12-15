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
        Read the table, plan a route, and make every shot count in a 3D local
        practice frame with ball collisions, cushions, pockets, scoring, and a
        computer opponent.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ◈
        </span>
        <div>
          <strong>Local practice is available</strong>
          Human multiplayer, saved match records, and authoritative online
          results are not implemented. This practice game has no money or
          rewards.
        </div>
      </div>
      <p>
        <Link className="button button-primary" to="/play/snooker">
          Play snooker
        </Link>
      </p>
      <p>
        <Link className="text-link" to="/games">
          ← Explore all games
        </Link>
      </p>
    </section>
  )
}
