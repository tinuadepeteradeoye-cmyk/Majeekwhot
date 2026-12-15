import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/tournaments')({
  component: TournamentsPage,
})

function TournamentsPage() {
  return (
    <section className="container games-page">
      <div className="page-intro">
        <span className="section-kicker">Play together</span>
        <h1 className="section-heading-title">Tournaments</h1>
        <p>
          We’ll publish a schedule when tournament registration, brackets, and
          match reporting are connected and ready.
        </p>
      </div>
      <div className="tournament-panel">
        <div>
          <span aria-hidden="true" className="tournament-symbol">
            ✦
          </span>
          <h2>Tournament listings aren’t live yet</h2>
          <p>
            There are no verified events to show. Tournament creation and
            registration are planned for a later phase.
          </p>
        </div>
      </div>
    </section>
  )
}
