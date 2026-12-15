import assert from 'node:assert/strict'
import test from 'node:test'
import {
  WHOT_RULES,
  createWhotDeck,
  createWhotGame,
  drawWhotCard,
  getPlayableCards,
  passAfterDrawing,
  playWhotCard,
  takeAiTurn,
} from './rules.ts'
import type { Card, WhotGameState } from './rules.ts'

function card(id: string, suit: Card['suit'], rank: number): Card {
  return { id, suit, rank }
}

function makeState(
  playerHand: Card[],
  aiHand: Card[],
  overrides: Partial<WhotGameState> = {},
): WhotGameState {
  return {
    drawPile: [card('draw-1', 'star', 7), card('draw-2', 'square', 10)],
    discardPile: [card('top', 'cross', 4)],
    hands: { player: playerHand, ai: aiHand },
    currentPlayer: 'player',
    currentSuit: 'cross',
    pendingDraw: 0,
    pendingRank: null,
    drawnCardId: null,
    status: 'playing',
    message: '',
    turns: 0,
    ...overrides,
  }
}

test('builds the documented 65-card MajeekWhot house deck', () => {
  const deck = createWhotDeck()
  assert.equal(deck.length, 65)
  assert.equal(new Set(deck.map((item) => item.id)).size, deck.length)
  assert.equal(deck.filter((item) => item.suit === 'whot').length, 5)
  assert.equal(deck.filter((item) => item.suit !== 'whot').length, 60)
  assert.deepEqual(
    WHOT_RULES.numberedRanks,
    [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
  )
})

test('deals six cards per player and a numbered opening discard', () => {
  const game = createWhotGame(() => 0.37)
  assert.equal(game.hands.player.length, 6)
  assert.equal(game.hands.ai.length, 6)
  assert.equal(game.drawPile.length + game.discardPile.length, 53)
  assert.notEqual(game.discardPile[0].suit, 'whot')
})

test('only matches by the active shape, number, or wild card are legal', () => {
  const game = makeState(
    [
      card('shape-match', 'cross', 3),
      card('number-match', 'star', 4),
      card('wild', 'whot', 20),
      card('illegal', 'circle', 8),
    ],
    [],
  )
  assert.deepEqual(
    getPlayableCards(game).map((item) => item.id),
    ['shape-match', 'number-match', 'wild'],
  )
})

test('requires a shape when playing a WHOT wild card', () => {
  const game = makeState(
    [card('wild', 'whot', 20), card('other', 'cross', 3)],
    [],
  )
  assert.throws(() => playWhotCard(game, 'player', 'wild'), /Choose a shape/)

  const next = playWhotCard(game, 'player', 'wild', 'triangle')
  assert.equal(next.currentSuit, 'triangle')
  assert.equal(next.currentPlayer, 'ai')
  assert.equal(next.discardPile.at(-1)?.id, 'wild')
})

test('suspension cards keep the turn with the player who played them', () => {
  const game = makeState(
    [card('suspend', 'circle', 1), card('held', 'square', 7)],
    [card('ai-card', 'star', 10)],
    { discardPile: [card('top', 'cross', 1)] },
  )
  const next = playWhotCard(game, 'player', 'suspend')
  assert.equal(next.currentPlayer, 'player')
  assert.equal(next.status, 'playing')
})

test('pick-two and pick-three penalties only stack with the same rank', () => {
  const game = makeState(
    [card('player-two', 'circle', 2), card('spare', 'square', 9)],
    [card('ai-two', 'triangle', 2), card('ai-spare', 'star', 3)],
    { discardPile: [card('top', 'cross', 2)] },
  )
  const playerMove = playWhotCard(game, 'player', 'player-two')
  assert.equal(playerMove.pendingDraw, 2)
  assert.deepEqual(
    getPlayableCards(playerMove, 'ai').map((item) => item.id),
    ['ai-two'],
  )

  const aiMove = playWhotCard(playerMove, 'ai', 'ai-two')
  assert.equal(aiMove.pendingDraw, 4)
  assert.equal(aiMove.currentPlayer, 'player')
})

test('draws penalty cards and passes the turn when no matching penalty is held', () => {
  const game = makeState(
    [card('player-two', 'circle', 2), card('player-spare', 'square', 7)],
    [card('ai-card', 'star', 3)],
    {
      discardPile: [card('top', 'cross', 2)],
      drawPile: [
        card('penalty-a', 'circle', 8),
        card('penalty-b', 'triangle', 11),
        card('penalty-c', 'square', 12),
      ],
    },
  )
  const penalty = playWhotCard(game, 'player', 'player-two')
  const accepted = drawWhotCard(penalty, 'ai', () => 0)
  assert.equal(accepted.hands.ai.length, 3)
  assert.equal(accepted.pendingDraw, 0)
  assert.equal(accepted.currentPlayer, 'player')
})

test('a playable market card can be played or passed, but not another card', () => {
  const game = makeState(
    [card('not-playable', 'square', 7)],
    [card('ai-card', 'star', 3)],
    {
      discardPile: [card('top', 'cross', 4)],
      drawPile: [card('other-draw', 'star', 10), card('drawn', 'cross', 11)],
    },
  )
  const drawn = drawWhotCard(game, 'player', () => 0)
  assert.equal(drawn.drawnCardId, 'drawn')
  assert.deepEqual(
    getPlayableCards(drawn).map((item) => item.id),
    ['drawn'],
  )
  assert.throws(
    () => playWhotCard(drawn, 'player', 'not-playable'),
    /not a legal move/,
  )
  assert.equal(passAfterDrawing(drawn).currentPlayer, 'ai')
})

test('AI plays a legal card and uses the WHOT effect strategically', () => {
  const game = makeState(
    [card('player-card', 'square', 7)],
    [
      card('ai-match', 'triangle', 4),
      card('ai-wild', 'whot', 20),
      card('ai-triangle', 'triangle', 7),
    ],
    {
      currentPlayer: 'ai',
      discardPile: [card('top', 'cross', 4)],
      currentSuit: 'cross',
    },
  )
  const next = takeAiTurn(game, 'hard', () => 0)
  assert.equal(next.discardPile.at(-1)?.id, 'ai-match')
  assert.equal(next.hands.ai.length, 2)
  assert.equal(next.currentPlayer, 'player')
})

test('all AI difficulty levels return legal moves from the current hand', () => {
  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    const game = makeState(
      [card('player-card', 'square', 7)],
      [card('ai-one', 'cross', 4), card('ai-two', 'triangle', 7)],
      {
        currentPlayer: 'ai',
        discardPile: [card('top', 'cross', 4)],
      },
    )
    const next = takeAiTurn(game, difficulty, () => 0)
    assert.notEqual(next.discardPile.at(-1)?.id, 'top')
    assert.equal(next.hands.ai.length, 1)
  }
})

test('14 gives the next player one card and leaves the turn with the player', () => {
  const game = makeState(
    [card('market', 'circle', 14), card('spare', 'square', 7)],
    [card('ai-card', 'star', 3)],
    {
      discardPile: [card('top', 'cross', 14)],
      drawPile: [card('market-draw', 'triangle', 8)],
    },
  )

  const next = playWhotCard(game, 'player', 'market')
  assert.equal(next.hands.ai.length, 2)
  assert.equal(next.currentPlayer, 'player')
  assert.match(next.message, /general-market/)
})

test('the first player to empty their hand wins immediately', () => {
  const game = makeState(
    [card('last-card', 'circle', 4)],
    [card('ai-card', 'square', 7)],
  )
  const next = playWhotCard(game, 'player', 'last-card')
  assert.equal(next.status, 'player-won')
  assert.equal(next.currentPlayer, 'player')
})

test('an AI practice match reaches a real terminal result', () => {
  let seed = 0x12345678
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 0x1_0000_0000
  }
  let game = createWhotGame(random)

  for (let turn = 0; turn < 5000 && game.status === 'playing'; turn += 1) {
    if (game.currentPlayer === 'ai') {
      game = takeAiTurn(game, 'hard', random)
      continue
    }

    const playable = getPlayableCards(game, 'player')
    if (playable.length === 0) {
      game = drawWhotCard(game, 'player', random)
      continue
    }

    const cardToPlay = playable[0]
    game = playWhotCard(
      game,
      'player',
      cardToPlay.id,
      cardToPlay.suit === 'whot' ? 'circle' : undefined,
    )
  }

  assert.notEqual(game.status, 'playing', 'practice match should finish')
  assert.ok(['player-won', 'ai-won', 'draw'].includes(game.status))
})
