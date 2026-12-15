import {
  createSnookerFrame,
  getColorSpot,
  respotBall,
  simulateShot,
} from './physics.ts'
import type { BallKind, ShotInput, SnookerBall } from './physics.ts'

export type SnookerPlayer = 'player' | 'ai'
export type AiDifficulty = 'easy' | 'medium' | 'hard'

const finalColors = [
  'yellow',
  'green',
  'brown',
  'blue',
  'pink',
  'black',
] as const

export interface SnookerGameState {
  balls: SnookerBall[]
  shotFrames: SnookerBall[][] | null
  currentPlayer: SnookerPlayer
  status: 'playing' | 'over'
  scores: Record<SnookerPlayer, number>
  redsRemaining: number
  needsColor: boolean
  finalColorIndex: number
  winner: SnookerPlayer | 'draw' | null
  message: string
}

export function createSnookerGame(): SnookerGameState {
  return {
    balls: createSnookerFrame(),
    shotFrames: null,
    currentPlayer: 'player',
    status: 'playing',
    scores: { player: 0, ai: 0 },
    redsRemaining: 15,
    needsColor: false,
    finalColorIndex: 0,
    winner: null,
    message: 'Your turn — aim for a red.',
  }
}

function getTargetKind(game: SnookerGameState): BallKind | 'color' {
  if (game.redsRemaining === 0) {
    return finalColors[game.finalColorIndex] ?? 'black'
  }
  return game.needsColor ? 'color' : 'red'
}

function matchesTarget(ball: SnookerBall, target: BallKind | 'color'): boolean {
  return target === 'color'
    ? ball.kind !== 'cue' && ball.kind !== 'red'
    : ball.kind === target
}

function foulValue(
  target: BallKind | 'color',
  balls: SnookerBall[],
  firstContact: SnookerBall | undefined,
): number {
  const targetValue =
    target === 'color'
      ? 4
      : (balls.find((ball) => ball.kind === target)?.value ?? 4)
  const pottedValue = balls.reduce(
    (highest, ball) => Math.max(highest, ball.value),
    0,
  )
  return Math.max(4, targetValue, pottedValue, firstContact?.value ?? 0)
}

function switchTurn(game: SnookerGameState, message: string): SnookerGameState {
  const currentPlayer = game.currentPlayer === 'player' ? 'ai' : 'player'
  return {
    ...game,
    currentPlayer,
    message:
      currentPlayer === 'player'
        ? `${message} Your turn.`
        : `${message} Computer opponent is playing…`,
  }
}

export function playSnookerShot(
  game: SnookerGameState,
  player: SnookerPlayer,
  shot: ShotInput,
): SnookerGameState {
  if (game.status !== 'playing') throw new Error('This frame is over.')
  if (game.currentPlayer !== player) throw new Error('It is not your turn.')

  const target = getTargetKind(game)
  const result = simulateShot(game.balls, shot)
  const firstContact = result.balls.find(
    (ball) => ball.id === result.firstContactBallId,
  )
  const pocketedBalls = result.balls.filter((ball) =>
    result.pottedBallIds.includes(ball.id),
  )
  const cuePotted = result.pottedBallIds.includes('cue')
  const wrongPocketed = pocketedBalls.some(
    (ball) => ball.kind !== 'cue' && !matchesTarget(ball, target),
  )
  const multipleColorsPotted =
    target === 'color' &&
    pocketedBalls.filter((ball) => ball.kind !== 'cue' && ball.kind !== 'red')
      .length > 1
  const wrongContact = !firstContact || !matchesTarget(firstContact, target)
  const foul =
    cuePotted || wrongPocketed || multipleColorsPotted || wrongContact
  let balls = result.balls
  const scores = { ...game.scores }
  let redsRemaining = balls.filter(
    (ball) => ball.kind === 'red' && !ball.potted,
  ).length
  let needsColor = game.needsColor
  let finalColorIndex = game.finalColorIndex

  if (foul) {
    const beneficiary = player === 'player' ? 'ai' : 'player'
    const penalty = foulValue(target, pocketedBalls, firstContact)
    scores[beneficiary] += penalty
    if (cuePotted) {
      balls = balls.map((ball) =>
        ball.kind === 'cue'
          ? {
              ...ball,
              x: -1.26,
              z: 0.18,
              vx: 0,
              vz: 0,
              potted: false,
            }
          : ball,
      )
    }
    if (redsRemaining > 0) {
      balls = balls.map((ball) =>
        ball.kind !== 'cue' && ball.kind !== 'red' && ball.potted
          ? respotBall(ball)
          : ball,
      )
    }
    return {
      ...switchTurn(
        { ...game, balls, scores, redsRemaining },
        `Foul — ${penalty} points awarded.`,
      ),
      shotFrames: result.frames,
    }
  }

  const legalPots = pocketedBalls.filter((ball) => matchesTarget(ball, target))
  if (legalPots.length > 0) {
    scores[player] += legalPots.reduce((total, ball) => total + ball.value, 0)
    if (target === 'red') {
      needsColor = true
      redsRemaining = Math.max(0, redsRemaining - legalPots.length)
    } else if (target === 'color' && redsRemaining > 0) {
      needsColor = false
      balls = balls.map((ball) =>
        legalPots.some((potted) => potted.id === ball.id)
          ? respotBall(ball)
          : ball,
      )
    } else {
      finalColorIndex += 1
      needsColor = false
    }

    if (finalColorIndex >= finalColors.length) {
      const winner =
        scores.player === scores.ai
          ? 'draw'
          : scores.player > scores.ai
            ? 'player'
            : 'ai'
      return {
        ...game,
        balls,
        shotFrames: result.frames,
        scores,
        redsRemaining,
        needsColor,
        finalColorIndex,
        status: 'over',
        winner,
        message:
          winner === 'draw'
            ? 'The frame ends in a draw.'
            : winner === 'player'
              ? 'Frame won — well played.'
              : 'The computer opponent wins the frame.',
      }
    }

    return {
      ...game,
      balls,
      shotFrames: result.frames,
      scores,
      redsRemaining,
      needsColor,
      finalColorIndex,
      message:
        player === 'player'
          ? 'Ball potted — keep your turn.'
          : 'Computer potted a ball and keeps the turn.',
    }
  }

  return {
    ...switchTurn({ ...game, balls, scores, redsRemaining }, 'No ball potted.'),
    shotFrames: result.frames,
  }
}

export function takeAiTurn(
  game: SnookerGameState,
  difficulty: AiDifficulty,
): SnookerGameState {
  if (game.status !== 'playing' || game.currentPlayer !== 'ai') return game

  const target = getTargetKind(game)
  const cueBall = game.balls.find((ball) => ball.kind === 'cue' && !ball.potted)
  const targets = game.balls.filter(
    (ball) =>
      !ball.potted && ball.kind !== 'cue' && matchesTarget(ball, target),
  )
  if (!cueBall || targets.length === 0) {
    return switchTurn(game, 'No legal ball is available.')
  }

  const closest = targets.reduce((best, ball) =>
    Math.hypot(ball.x - cueBall.x, ball.z - cueBall.z) <
    Math.hypot(best.x - cueBall.x, best.z - cueBall.z)
      ? ball
      : best,
  )
  const dx = closest.x - cueBall.x
  const dz = closest.z - cueBall.z
  const error =
    difficulty === 'easy' ? 0.2 : difficulty === 'medium' ? 0.09 : 0.025
  const angle =
    Math.atan2(dz, dx) +
    Math.sin(game.scores.ai + game.scores.player + 1) * error
  const distance = Math.hypot(dx, dz)

  return playSnookerShot(game, 'ai', {
    angle,
    power: Math.max(22, Math.min(78, 20 + distance * 19)),
    sideSpin: 0,
  })
}

export function getSnookerTarget(game: SnookerGameState): BallKind | 'color' {
  return getTargetKind(game)
}

export function getSnookerColorSpot(kind: Exclude<BallKind, 'cue' | 'red'>) {
  return getColorSpot(kind)
}
