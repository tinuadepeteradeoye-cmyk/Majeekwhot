import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/games/whot')({
  component: WhotPage,
})

function WhotPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">2D card game · phase 3</span>
      <h1>WHOT</h1>
      <p>
        A familiar Nigerian card-game favorite, designed for thoughtful turns,
        lively tables, and fair matches.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ◈
        </span>
        <div>
          <strong>Game is not playable yet</strong>
          The WHOT rules engine, AI opponents, and multiplayer are planned for a
          later development phase. No match or result is being simulated.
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
