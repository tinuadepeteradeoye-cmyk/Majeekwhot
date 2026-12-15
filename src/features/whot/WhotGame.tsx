import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { AiDifficulty, Card, WhotGameState, WhotSuit } from './rules'
import {
  WHOT_RULES,
  createWhotGame,
  drawWhotCard,
  getCardPoints,
  getPlayableCards,
  getRemainingPoints,
  getSuitLabel,
  passAfterDrawing,
  playWhotCard,
  takeAiTurn,
} from './rules'

const suitIcons: Record<WhotSuit, string> = {
  circle: '●',
  triangle: '▲',
  cross: '✚',
  square: '■',
  star: '★',
}

function CardFace({
  card,
  compact = false,
}: {
  card: Card
  compact?: boolean
}) {
  const wild = card.suit === 'whot'
  return (
    <span
      aria-hidden="true"
      className={`whot-card-face${wild ? ' whot-card-wild' : ''}${compact ? ' whot-card-compact' : ''}`}
    >
      <span className="whot-card-corner">{wild ? 'W' : card.rank}</span>
      <span className="whot-card-center">
        {card.suit === 'whot' ? 'WHOT' : suitIcons[card.suit]}
      </span>
      <span className="whot-card-bottom">
        {wild ? '20' : getSuitLabel(card.suit)}
      </span>
    </span>
  )
}

function CardBack() {
  return <span aria-label="Face-down card" className="whot-card-back-face" />
}

export function WhotGame() {
  const [game, setGame] = useState<WhotGameState | null>(null)
  const [difficulty, setDifficulty] = useState<AiDifficulty>('medium')
  const [chosenCard, setChosenCard] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')

  const playableIds = useMemo(
    () => new Set(game ? getPlayableCards(game).map((card) => card.id) : []),
    [game],
  )

  useEffect(() => {
    setGame(createWhotGame())
  }, [])

  useEffect(() => {
    if (!game || game.status !== 'playing' || game.currentPlayer !== 'ai') {
      return
    }

    const timer = window.setTimeout(() => {
      setGame((current) =>
        current ? takeAiTurn(current, difficulty) : current,
      )
    }, 650)

    return () => window.clearTimeout(timer)
  }, [difficulty, game])

  if (!game) {
    return (
      <section className="container whot-page">
        <div className="whot-page-heading">
          <div>
            <span className="section-kicker">WHOT · local practice</span>
            <h1>Take your seat.</h1>
          </div>
        </div>
        <div aria-live="polite" className="whot-game-shell whot-game-loading">
          Shuffling your cards…
        </div>
      </section>
    )
  }

  const currentGame = game

  function applyMove(move: () => ReturnType<typeof playWhotCard>) {
    try {
      setActionError('')
      setGame(move())
      setChosenCard(null)
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'That move could not be made.',
      )
    }
  }

  function selectCard(card: Card) {
    if (!playableIds.has(card.id)) return

    if (card.suit === 'whot') {
      setChosenCard(card.id)
      return
    }

    applyMove(() => playWhotCard(currentGame, 'player', card.id))
  }

  function chooseSuit(suit: WhotSuit) {
    if (!chosenCard) return
    applyMove(() => playWhotCard(currentGame, 'player', chosenCard, suit))
  }

  function drawCard() {
    try {
      setActionError('')
      setGame(drawWhotCard(currentGame, 'player'))
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'A card could not be drawn.',
      )
    }
  }

  const topCard = game.discardPile.at(-1)!
  const playerTurn =
    game.status === 'playing' && game.currentPlayer === 'player'
  const aiThinking = game.status === 'playing' && game.currentPlayer === 'ai'
  const canDraw = playerTurn && playableIds.size === 0 && !game.drawnCardId

  return (
    <section className="container whot-page">
      <div className="whot-page-heading">
        <div>
          <span className="section-kicker">WHOT · local practice</span>
          <h1>Take your seat.</h1>
          <p>
            Play a complete, unranked match against a clearly identified AI.
          </p>
        </div>
        <Link className="text-link" to="/games/whot">
          Game rules <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="whot-notice">
        Local practice only. This match is not online, ranked, saved, or
        connected to coins or money.
      </div>

      <div className="whot-game-shell">
        <div className="whot-game-toolbar">
          <div className="whot-opponent">
            <span aria-hidden="true" className="whot-avatar">
              AI
            </span>
            <span>
              <strong>Computer opponent</strong>
              <small>
                {difficulty} difficulty · {game.hands.ai.length} cards
              </small>
            </span>
          </div>
          <label className="difficulty-picker">
            <span>AI difficulty</span>
            <select
              disabled={game.status !== 'playing' || game.turns > 0}
              onChange={(event) =>
                setDifficulty(event.target.value as AiDifficulty)
              }
              value={difficulty}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>

        <div className="whot-table">
          <div className="whot-table-glow" />
          <div aria-label="Opponent's hand" className="whot-opponent-hand">
            {game.hands.ai.map((card, index) => (
              <span className="whot-opponent-card" key={`${card.id}-${index}`}>
                <CardBack />
              </span>
            ))}
          </div>

          <div className="whot-center-play">
            <div className="whot-pile">
              <span className="whot-pile-count">{game.drawPile.length}</span>
              <button
                aria-label={`Draw a card${game.pendingDraw ? `, or accept ${game.pendingDraw} penalty cards` : ''}`}
                className="whot-deck-button"
                disabled={!canDraw || aiThinking}
                onClick={drawCard}
                type="button"
              >
                <CardBack />
                <span>
                  {game.pendingDraw ? `Draw ${game.pendingDraw}` : 'Draw'}
                </span>
              </button>
            </div>
            <div aria-label="Top discard card" className="whot-discard">
              <CardFace card={topCard} />
            </div>
          </div>

          <div aria-live="polite" className="whot-turn-message">
            <span aria-hidden="true" className="whot-current-suit">
              {suitIcons[game.currentSuit]}
            </span>
            <span>{aiThinking ? 'AI is choosing a move…' : game.message}</span>
          </div>

          <div aria-label="Your hand" className="whot-player-hand">
            {game.hands.player.map((card) => {
              const playable = playableIds.has(card.id)
              const justDrawn = card.id === game.drawnCardId
              return (
                <button
                  aria-label={`${playable ? 'Play' : 'Cannot play'} ${card.suit === 'whot' ? 'WHOT wild card' : `${getCardPoints(card)} of ${card.suit}`}${justDrawn ? ', just drawn' : ''}`}
                  className={`whot-hand-card${playable ? ' is-playable' : ''}${justDrawn ? ' is-drawn' : ''}`}
                  disabled={!playable || !playerTurn}
                  key={card.id}
                  onClick={() => selectCard(card)}
                  type="button"
                >
                  <CardFace card={card} compact />
                </button>
              )
            })}
          </div>

          {playerTurn && game.drawnCardId && (
            <button
              className="button button-quiet whot-pass-button"
              onClick={() => {
                setGame(passAfterDrawing(game))
                setActionError('')
              }}
              type="button"
            >
              Pass this card
            </button>
          )}

          {actionError && (
            <p aria-live="assertive" className="whot-error" role="alert">
              {actionError}
            </p>
          )}
        </div>

        <div className="whot-game-footer">
          <span>
            Your hand: <strong>{game.hands.player.length}</strong>
          </span>
          <span>
            Remaining points:{' '}
            <strong>{getRemainingPoints(game.hands.player)}</strong>
          </span>
          <button
            className="button button-quiet"
            onClick={() => {
              setGame(createWhotGame())
              setChosenCard(null)
              setActionError('')
            }}
            type="button"
          >
            New game
          </button>
        </div>
      </div>

      {game.status !== 'playing' && (
        <div aria-live="polite" className="whot-result">
          <span className="section-kicker">Practice match complete</span>
          <h2>
            {game.status === 'player-won'
              ? 'You win!'
              : game.status === 'ai-won'
                ? 'AI wins this round.'
                : 'It’s a draw.'}
          </h2>
          <p>
            No ranking, coins, or reward is attached to this local practice
            match.
          </p>
          <button
            className="button button-primary"
            onClick={() => {
              setGame(createWhotGame())
              setChosenCard(null)
              setActionError('')
            }}
            type="button"
          >
            Play again
          </button>
        </div>
      )}

      {chosenCard && (
        <div
          aria-labelledby="whot-suit-title"
          aria-modal="true"
          className="whot-suit-backdrop"
          role="dialog"
        >
          <div className="whot-suit-dialog">
            <span className="section-kicker">WHOT wild card</span>
            <h2 id="whot-suit-title">Choose the next shape</h2>
            <div className="whot-suit-options">
              {WHOT_RULES.suits.map((suit) => (
                <button
                  className="button button-quiet"
                  key={suit}
                  onClick={() => chooseSuit(suit)}
                  type="button"
                >
                  <span aria-hidden="true">{suitIcons[suit]}</span>
                  {getSuitLabel(suit)}
                </button>
              ))}
            </div>
            <button
              className="text-link whot-cancel-choice"
              onClick={() => setChosenCard(null)}
              type="button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
