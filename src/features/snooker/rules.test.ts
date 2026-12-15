import assert from 'node:assert/strict'
import test from 'node:test'
import { BALL_RADIUS, createSnookerFrame, simulateShot } from './physics.ts'
import type { SnookerBall } from './physics.ts'
import {
  createSnookerGame,
  getSnookerTarget,
  playSnookerShot,
} from './rules.ts'

function ball(
  id: string,
  kind: SnookerBall['kind'],
  x: number,
  z: number,
): SnookerBall {
  const values: Record<SnookerBall['kind'], number> = {
    cue: 0,
    red: 1,
    yellow: 2,
    green: 3,
    brown: 4,
    blue: 5,
    pink: 6,
    black: 7,
  }
  return {
    id,
    kind,
    value: values[kind],
    x,
    z,
    vx: 0,
    vz: 0,
    potted: false,
    spotX: x,
    spotZ: z,
  }
}

test('creates a full frame with one cue ball, fifteen reds, and six colours', () => {
  const balls = createSnookerFrame()

  assert.equal(balls.length, 22)
  assert.equal(balls.filter((item) => item.kind === 'red').length, 15)
  assert.equal(balls.filter((item) => item.kind === 'cue').length, 1)
  assert.equal(
    balls.filter((item) => item.kind !== 'red' && item.kind !== 'cue').length,
    6,
  )
})

test('a direct shot transfers momentum and records first contact', () => {
  const result = simulateShot(
    [ball('cue', 'cue', -0.5, 0), ball('red', 'red', 0, 0)],
    { angle: 0, power: 50, sideSpin: 0 },
  )

  assert.equal(result.firstContactBallId, 'red')
  assert.ok(result.balls.find((item) => item.id === 'red')!.x > BALL_RADIUS * 2)
  assert.ok(result.frames.length > 1)
  assert.ok(result.frames.at(-1)!.find((item) => item.id === 'red')!.x > 0)
})

test('a cushion returns a ball into the playing area', () => {
  const result = simulateShot([ball('cue', 'cue', 1.5, 0)], {
    angle: 0,
    power: 35,
    sideSpin: 0,
  })

  assert.ok(result.balls[0].x < 1.5)
  assert.deepEqual(result.pottedBallIds, [])
})

test('a legally potted red scores and makes a colour the next target', () => {
  const game = createSnookerGame()
  game.balls = [ball('cue', 'cue', 1, 0.83), ball('red', 'red', 1.35, 0.83)]
  game.redsRemaining = 1

  const afterShot = playSnookerShot(game, 'player', {
    angle: 0,
    power: 35,
    sideSpin: 0,
  })

  assert.equal(afterShot.scores.player, 1)
  assert.equal(afterShot.redsRemaining, 0)
  assert.equal(afterShot.currentPlayer, 'player')
  assert.equal(getSnookerTarget(afterShot), 'yellow')
})

test('wrong first contact awards the opponent a foul and ends the turn', () => {
  const game = createSnookerGame()
  game.balls = [
    ball('cue', 'cue', -0.5, 0),
    ball('black', 'black', 0, 0),
    ball('red', 'red', 0.4, 0.4),
  ]
  game.redsRemaining = 1

  const afterShot = playSnookerShot(game, 'player', {
    angle: 0,
    power: 30,
    sideSpin: 0,
  })

  assert.equal(afterShot.scores.ai, 7)
  assert.equal(afterShot.currentPlayer, 'ai')
  assert.match(afterShot.message, /Foul/)
})

test('pocketing the final black completes the frame', () => {
  const game = createSnookerGame()
  game.balls = [ball('cue', 'cue', 1, 0.83), ball('black', 'black', 1.35, 0.83)]
  game.redsRemaining = 0
  game.finalColorIndex = 5

  const afterShot = playSnookerShot(game, 'player', {
    angle: 0,
    power: 35,
    sideSpin: 0,
  })

  assert.equal(afterShot.status, 'over')
  assert.equal(afterShot.winner, 'player')
})

test('rejects attempts to play outside the current turn', () => {
  const game = createSnookerGame()

  assert.throws(
    () =>
      playSnookerShot(game, 'ai', {
        angle: 0,
        power: 40,
        sideSpin: 0,
      }),
    /not your turn/,
  )
})
