import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/games/table-tennis')({
  component: TableTennisPage,
})

function TableTennisPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">3D quick reflexes · phase 5</span>
      <h1>Table Tennis</h1>
      <p>
        Fast rallies, quick reactions, and precise placement are at the heart of
        the table-tennis experience planned for MajeekWhot.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ◈
        </span>
        <div>
          <strong>Game is not playable yet</strong>
          The 3D table, ball physics, scoring, and opponents have not been
          implemented. No rallies or results are being simulated.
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
