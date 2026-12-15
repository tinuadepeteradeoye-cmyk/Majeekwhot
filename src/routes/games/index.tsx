import { createFileRoute } from '@tanstack/react-router'
import { GameCard } from '#/components/GameCard'
import { games } from '#/features/games/catalog'

export const Route = createFileRoute('/games/')({
  component: GamesPage,
})

function GamesPage() {
  return (
    <section className="container games-page">
      <div className="page-intro">
        <span className="section-kicker">Find your game</span>
        <h1 className="section-heading-title">Choose your table.</h1>
        <p>
          Three different ways to play, brought together in one friendly
          community. The game engines are being developed in stages; none are
          playable yet.
        </p>
      </div>
      <div className="game-grid">
        {games.map((game) => (
          <GameCard game={game} key={game.id} />
        ))}
      </div>
    </section>
  )
}
