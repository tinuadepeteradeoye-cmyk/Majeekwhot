import { Link, createFileRoute } from '@tanstack/react-router'
import { GameCard } from '#/components/GameCard'
import { games } from '#/features/games/catalog'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <>
      <section className="container hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span aria-hidden="true" className="eyebrow-dot" />A fresh take on
            friendly competition
          </span>
          <h1>
            Skill, <em>strategy</em>, and a little{' '}
            <span className="hero-mint">majeek.</span>
          </h1>
          <p className="hero-description">
            Gather for a familiar favorite or find a new game to love.
            MajeekWhot is being built around fair play, Nigerian game culture,
            and good company.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/games">
              Explore the games{' '}
              <span aria-hidden="true" className="button-arrow">
                ↗
              </span>
            </Link>
            <Link className="button button-quiet" to="/responsible-gaming">
              How we play
            </Link>
          </div>
          <div aria-label="Platform principles" className="hero-note">
            <span>
              <strong>01</strong> Free to play
            </span>
            <span>
              <strong>02</strong> Virtual coins only
            </span>
            <span>
              <strong>03</strong> Fair play first
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="hero-visual">
          <div className="whot-card whot-card-back" />
          <div className="whot-card">
            <span className="whot-emblem">W</span>
          </div>
          <div className="floating-note note-top">
            <span className="floating-icon">✦</span>
            <span>
              Made for good company
              <small>Play together, play fair</small>
            </span>
          </div>
          <div className="floating-note note-bottom">
            <span className="floating-icon">◈</span>
            <span>
              Your next favorite game
              <small>Three worlds, one table</small>
            </span>
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Choose your table</span>
              <h2>Three games. Your kind of play.</h2>
            </div>
            <p>
              Start with the classic, then find your rhythm across the table and
              the baize.
            </p>
          </div>
          <div className="game-grid">
            {games.map((game) => (
              <GameCard game={game} key={game.id} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">The table is taking shape</span>
              <h2>Built to play fair, from the first move.</h2>
            </div>
            <Link className="text-link" to="/responsible-gaming">
              Our approach <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="service-panel">
            <span aria-hidden="true" className="service-icon">
              ✦
            </span>
            <div>
              <strong>Early access foundation</strong>
              Accounts, live matches, and tournament schedules are not connected
              yet. We’ll show real service data here when those systems are
              available—never made-up player counts or matches.
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
