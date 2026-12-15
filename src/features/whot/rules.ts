export const WHOT_RULES = {
  name: 'MajeekWhot house rules v1',
  suits: ['circle', 'triangle', 'cross', 'square', 'star'] as const,
  numberedRanks: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14] as const,
  wildRank: 20,
  wildCards: 5,
  openingHandSize: 6,
  specialCards: {
    1: 'suspend',
    2: 'pick-two',
    5: 'pick-three',
    8: 'suspend',
    14: 'general-market',
  },
  drawRule:
    'Draw one card when unable to play. If that card is playable, it may be played immediately or passed.',
  stackingRule:
    'Pick-two and pick-three penalties can only be stacked with the same rank.',
} as const

export type WhotSuit = (typeof WHOT_RULES.suits)[number]
export type PlayerId = 'player' | 'ai'
export type AiDifficulty = 'easy' | 'medium' | 'hard'
export type GameStatus = 'playing' | 'player-won' | 'ai-won' | 'draw'

export type Card = {
  id: string
  suit: WhotSuit | 'whot'
  rank: number
}

export type WhotGameState = {
  drawPile: Card[]
  discardPile: Card[]
  hands: Record<PlayerId, Card[]>
  currentPlayer: PlayerId
  currentSuit: WhotSuit
  pendingDraw: number
  pendingRank: 2 | 5 | null
  drawnCardId: string | null
  status: GameStatus
  message: string
  turns: number
}

export type RandomSource = () => number

function shuffle<T>(items: T[], random: RandomSource): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex]!,
      shuffled[index]!,
    ]
  }
  return shuffled
}

export function createWhotDeck(): Card[] {
  const numberedCards = WHOT_RULES.suits.flatMap((suit) =>
    WHOT_RULES.numberedRanks.map((rank) => ({
      id: `${suit}-${rank}`,
      suit,
      rank,
    })),
  )

  const wildCards = Array.from(
    { length: WHOT_RULES.wildCards },
    (_, index) => ({
      id: `whot-${index + 1}`,
      suit: 'whot' as const,
      rank: WHOT_RULES.wildRank,
    }),
  )

  return [...numberedCards, ...wildCards]
}

export function createWhotGame(
  random: RandomSource = Math.random,
): WhotGameState {
  const deck = shuffle(createWhotDeck(), random)
  const playerHand = deck.splice(0, WHOT_RULES.openingHandSize)
  const aiHand = deck.splice(0, WHOT_RULES.openingHandSize)
  const openingIndex = deck.findIndex((card) => card.suit !== 'whot')

  if (openingIndex === -1) {
    throw new Error('Unable to prepare a valid opening card.')
  }
  const openingCard = deck.splice(openingIndex, 1)[0]
  if (openingCard.suit === 'whot') {
    throw new Error('Unable to prepare a valid opening card.')
  }

  return {
    drawPile: deck,
    discardPile: [openingCard],
    hands: { player: playerHand, ai: aiHand },
    currentPlayer: 'player',
    currentSuit: openingCard.suit,
    pendingDraw: 0,
    pendingRank: null,
    drawnCardId: null,
    status: 'playing',
    message: 'Your turn. Match the shape or number, or play a WHOT card.',
    turns: 0,
  }
}

function otherPlayer(player: PlayerId): PlayerId {
  return player === 'player' ? 'ai' : 'player'
}

function isLegalCard(
  state: WhotGameState,
  card: Card,
  player: PlayerId,
): boolean {
  if (state.pendingDraw > 0) {
    return card.rank === state.pendingRank
  }

  if (state.drawnCardId && player === state.currentPlayer) {
    return card.id === state.drawnCardId
  }

  const topCard = state.discardPile.at(-1)
  return (
    card.suit === 'whot' ||
    card.rank === topCard?.rank ||
    card.suit === state.currentSuit
  )
}

export function getPlayableCards(
  state: WhotGameState,
  player: PlayerId = state.currentPlayer,
): Card[] {
  if (state.status !== 'playing' || state.currentPlayer !== player) {
    return []
  }

  return state.hands[player].filter((card) => isLegalCard(state, card, player))
}

function takeFromDrawPile(
  state: WhotGameState,
  amount: number,
  random: RandomSource,
): { cards: Card[]; drawPile: Card[]; discardPile: Card[] } {
  let drawPile = [...state.drawPile]
  let discardPile = [...state.discardPile]
  const cards: Card[] = []

  while (cards.length < amount) {
    if (drawPile.length === 0 && discardPile.length > 1) {
      const topCard = discardPile.at(-1)!
      drawPile = shuffle(discardPile.slice(0, -1), random)
      discardPile = [topCard]
    }

    const card = drawPile.pop()
    if (!card) break
    cards.push(card)
  }

  return { cards, drawPile, discardPile }
}

function finishForEmptyHand(
  state: WhotGameState,
  player: PlayerId,
): WhotGameState {
  const status: GameStatus = player === 'player' ? 'player-won' : 'ai-won'
  return {
    ...state,
    status,
    currentPlayer: player,
    drawnCardId: null,
    message:
      player === 'player' ? 'You won the game!' : 'The AI won this game.',
  }
}

function endWhenNoCardsRemain(state: WhotGameState): WhotGameState {
  if (state.drawPile.length > 0 || state.discardPile.length > 1) return state
  return {
    ...state,
    status: 'draw',
    drawnCardId: null,
    message: 'No cards remain to draw. The game is a draw.',
  }
}

export function playWhotCard(
  state: WhotGameState,
  player: PlayerId,
  cardId: string,
  chosenSuit?: WhotSuit,
): WhotGameState {
  if (state.status !== 'playing') {
    throw new Error('This game has already ended.')
  }
  if (state.currentPlayer !== player) {
    throw new Error('It is not this player’s turn.')
  }

  const hand = state.hands[player]
  const card = hand.find((item) => item.id === cardId)
  if (!card) throw new Error('That card is not in this player’s hand.')
  if (!isLegalCard(state, card, player)) {
    throw new Error('That card is not a legal move.')
  }
  const nextSuit = card.suit === 'whot' ? chosenSuit : card.suit
  if (!nextSuit) {
    throw new Error('Choose a shape when playing a WHOT card.')
  }
  if (chosenSuit && !WHOT_RULES.suits.includes(chosenSuit)) {
    throw new Error('Choose a valid shape.')
  }

  const remainingHand = hand.filter((item) => item.id !== cardId)
  const nextState: WhotGameState = {
    ...state,
    hands: { ...state.hands, [player]: remainingHand },
    discardPile: [...state.discardPile, card],
    currentSuit: nextSuit,
    drawnCardId: null,
    turns: state.turns + 1,
  }

  if (remainingHand.length === 0) {
    return finishForEmptyHand(nextState, player)
  }

  const opponent = otherPlayer(player)

  if (card.rank === 2 || card.rank === 5) {
    const penalty = card.rank === 2 ? 2 : 3
    const stackedDraw = state.pendingDraw + penalty
    return {
      ...nextState,
      currentPlayer: opponent,
      pendingDraw: stackedDraw,
      pendingRank: card.rank,
      message: `${player === 'player' ? 'You' : 'The AI'} played ${card.rank}. The next player must stack or draw ${stackedDraw}.`,
    }
  }

  if (state.pendingDraw > 0) {
    const { cards, drawPile, discardPile } = takeFromDrawPile(
      nextState,
      state.pendingDraw,
      Math.random,
    )
    const nextPlayer = otherPlayer(opponent)
    const updated: WhotGameState = {
      ...nextState,
      drawPile,
      discardPile,
      hands: {
        ...nextState.hands,
        [opponent]: [...nextState.hands[opponent], ...cards],
      },
      currentPlayer: nextPlayer,
      pendingDraw: 0,
      pendingRank: null,
      message: `${opponent === 'player' ? 'You' : 'The AI'} drew ${cards.length} penalty card${cards.length === 1 ? '' : 's'} and missed a turn.`,
    }
    return endWhenNoCardsRemain(updated)
  }

  if (card.rank === 1 || card.rank === 8) {
    return {
      ...nextState,
      currentPlayer: player,
      message: `${player === 'player' ? 'You' : 'The AI'} suspended the next player and play again.`,
    }
  }

  if (card.rank === 14) {
    const { cards, drawPile, discardPile } = takeFromDrawPile(
      nextState,
      1,
      Math.random,
    )
    const updated: WhotGameState = {
      ...nextState,
      drawPile,
      discardPile,
      hands: {
        ...nextState.hands,
        [opponent]: [...nextState.hands[opponent], ...cards],
      },
      currentPlayer: player,
      message: `${opponent === 'player' ? 'You' : 'The AI'} drew a general-market card and missed a turn.`,
    }
    return endWhenNoCardsRemain(updated)
  }

  return {
    ...nextState,
    currentPlayer: opponent,
    message: player === 'player' ? 'AI’s turn.' : 'Your turn.',
  }
}

export function drawWhotCard(
  state: WhotGameState,
  player: PlayerId,
  random: RandomSource = Math.random,
): WhotGameState {
  if (state.status !== 'playing')
    throw new Error('This game has already ended.')
  if (state.currentPlayer !== player)
    throw new Error('It is not this player’s turn.')
  if (state.drawnCardId) throw new Error('Pass or play the card you just drew.')
  if (state.pendingDraw > 0 && state.pendingRank === null) {
    throw new Error('The active draw penalty is invalid.')
  }
  if (state.pendingDraw === 0 && getPlayableCards(state, player).length > 0) {
    throw new Error('Play a legal card before drawing.')
  }

  const drawCount = state.pendingDraw || 1
  const { cards, drawPile, discardPile } = takeFromDrawPile(
    state,
    drawCount,
    random,
  )
  const nextHand = [...state.hands[player], ...cards]
  const opponent = otherPlayer(player)
  const base: WhotGameState = {
    ...state,
    drawPile,
    discardPile,
    hands: { ...state.hands, [player]: nextHand },
    pendingDraw: 0,
    pendingRank: null,
    turns: state.turns + 1,
  }

  if (cards.length === 0) return endWhenNoCardsRemain(base)

  if (state.pendingDraw > 0) {
    return endWhenNoCardsRemain({
      ...base,
      currentPlayer: opponent,
      message: `${player === 'player' ? 'You' : 'The AI'} drew ${cards.length} penalty card${cards.length === 1 ? '' : 's'} and missed a turn.`,
    })
  }

  const drawnCard = cards[0]
  const drawnCardIsPlayable = isLegalCard(base, drawnCard, player)
  const candidate: WhotGameState = {
    ...base,
    drawnCardId: drawnCard.id,
  }

  if (drawnCardIsPlayable) {
    return {
      ...candidate,
      message: 'You drew a playable card. Play it now or pass your turn.',
    }
  }

  return {
    ...base,
    currentPlayer: opponent,
    message:
      player === 'player'
        ? 'You drew a card. AI’s turn.'
        : 'AI drew a card. Your turn.',
  }
}

export function passAfterDrawing(state: WhotGameState): WhotGameState {
  if (
    state.status !== 'playing' ||
    state.currentPlayer !== 'player' ||
    !state.drawnCardId
  ) {
    throw new Error('There is no playable drawn card to pass.')
  }

  return {
    ...state,
    currentPlayer: 'ai',
    drawnCardId: null,
    message: 'You passed the playable drawn card. AI’s turn.',
  }
}

function getBestSuit(hand: Card[], random: RandomSource): WhotSuit {
  const counts = WHOT_RULES.suits.map((suit) => ({
    suit,
    count: hand.filter((card) => card.suit === suit).length,
  }))
  const highestCount = Math.max(...counts.map((item) => item.count))
  const best = counts.filter((item) => item.count === highestCount)
  return best[Math.floor(random() * best.length)].suit
}

export function takeAiTurn(
  state: WhotGameState,
  difficulty: AiDifficulty = 'medium',
  random: RandomSource = Math.random,
): WhotGameState {
  if (state.status !== 'playing' || state.currentPlayer !== 'ai') return state

  let working = state
  let playable = getPlayableCards(working, 'ai')

  if (playable.length === 0) {
    working = drawWhotCard(working, 'ai', random)
    if (working.status !== 'playing' || working.currentPlayer !== 'ai') {
      return working
    }
    playable = getPlayableCards(working, 'ai')
    if (playable.length === 0) return working
  }

  let chosenCard: Card
  if (difficulty === 'easy') {
    chosenCard = playable[Math.floor(random() * playable.length)]
  } else if (difficulty === 'medium') {
    chosenCard = [...playable].sort((a, b) => a.rank - b.rank)[0]
  } else {
    chosenCard = [...playable].sort((a, b) => {
      const score = (card: Card) => {
        if (card.suit === 'whot') return -20
        const remainingSuitCount = working.hands.ai.filter(
          (item) => item.id !== card.id && item.suit === card.suit,
        ).length
        const specialBonus = [2, 5, 14].includes(card.rank) ? 5 : 0
        return remainingSuitCount * 3 + specialBonus - card.rank / 10
      }
      return score(b) - score(a)
    })[0]
  }

  const remainingHand = working.hands.ai.filter(
    (card) => card.id !== chosenCard.id,
  )
  const chosenSuit =
    chosenCard.suit === 'whot' ? getBestSuit(remainingHand, random) : undefined

  return playWhotCard(working, 'ai', chosenCard.id, chosenSuit)
}

export function getCardPoints(card: Card): number {
  return card.rank === WHOT_RULES.wildRank ? 20 : card.rank
}

export function getRemainingPoints(hand: Card[]): number {
  return hand.reduce((total, card) => total + getCardPoints(card), 0)
}

export function getSuitLabel(suit: WhotSuit | 'whot'): string {
  if (suit === 'whot') return 'WHOT'
  return `${suit[0].toUpperCase()}${suit.slice(1)}`
}
