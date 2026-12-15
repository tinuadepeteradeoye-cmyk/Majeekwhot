import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import type { games } from '#/features/games/catalog'

type Game = (typeof games)[number]

export function GameCard({ game }: { game: Game }) {
  return (
    <Link
      className="game-card"
      style={
        {
          '--game-accent': game.accent,
          '--game-glow': game.glow,
        } as CSSProperties
      }
      to={game.path}
    >
      <div className="game-card-content">
        <div className="game-card-top">
          <span className="game-label">{game.category}</span>
          <span aria-hidden="true" className="game-symbol">
            {game.symbol}
          </span>
        </div>
        <h3>{game.name}</h3>
        <p>{game.description}</p>
        <div className="game-card-bottom">
          <span>Explore game</span>
          <span aria-hidden="true" className="game-card-arrow">
            →
          </span>
        </div>
      </div>
    </Link>
  )
}
