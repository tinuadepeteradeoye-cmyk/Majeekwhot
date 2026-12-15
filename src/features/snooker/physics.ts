export const TABLE_LENGTH = 3.56
export const TABLE_WIDTH = 1.78
export const BALL_RADIUS = 0.02625
export const POCKET_RADIUS = 0.115

export type BallKind =
  'cue' | 'red' | 'yellow' | 'green' | 'brown' | 'blue' | 'pink' | 'black'

export interface SnookerBall {
  id: string
  kind: BallKind
  value: number
  x: number
  z: number
  vx: number
  vz: number
  potted: boolean
  spotX: number
  spotZ: number
}

export interface ShotInput {
  angle: number
  power: number
  sideSpin: number
}

export interface ShotResult {
  balls: SnookerBall[]
  firstContactBallId: string | null
  pottedBallIds: string[]
  frames: SnookerBall[][]
}

const ballValues: Record<BallKind, number> = {
  cue: 0,
  red: 1,
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
}

const colorSpots: Array<{
  kind: Exclude<BallKind, 'cue' | 'red'>
  x: number
  z: number
}> = [
  { kind: 'yellow', x: -1.07, z: 0.29 },
  { kind: 'green', x: -1.07, z: -0.29 },
  { kind: 'brown', x: -1.07, z: 0 },
  { kind: 'blue', x: 0, z: 0 },
  { kind: 'pink', x: 0.55, z: 0 },
  { kind: 'black', x: 1.42, z: 0 },
]

const pockets = [
  { x: -TABLE_LENGTH / 2, z: -TABLE_WIDTH / 2, radius: POCKET_RADIUS },
  { x: -TABLE_LENGTH / 2, z: TABLE_WIDTH / 2, radius: POCKET_RADIUS },
  { x: TABLE_LENGTH / 2, z: -TABLE_WIDTH / 2, radius: POCKET_RADIUS },
  { x: TABLE_LENGTH / 2, z: TABLE_WIDTH / 2, radius: POCKET_RADIUS },
  { x: 0, z: -TABLE_WIDTH / 2, radius: POCKET_RADIUS * 0.88 },
  { x: 0, z: TABLE_WIDTH / 2, radius: POCKET_RADIUS * 0.88 },
]

function makeBall(id: string, kind: BallKind, x: number, z: number) {
  return {
    id,
    kind,
    value: ballValues[kind],
    x,
    z,
    vx: 0,
    vz: 0,
    potted: false,
    spotX: x,
    spotZ: z,
  } satisfies SnookerBall
}

export function createSnookerFrame(): SnookerBall[] {
  const balls = [
    makeBall('cue', 'cue', -1.26, 0.18),
    ...colorSpots.map(({ kind, x, z }) => makeBall(kind, kind, x, z)),
  ]

  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column <= row; column += 1) {
      const x = 0.82 + row * BALL_RADIUS * 1.94
      const z = (column - row / 2) * BALL_RADIUS * 1.94
      balls.push(makeBall(`red-${row}-${column}`, 'red', x, z))
    }
  }

  return balls
}

function reflectAtCushion(ball: SnookerBall) {
  const halfLength = TABLE_LENGTH / 2
  const halfWidth = TABLE_WIDTH / 2
  const xLimit = halfLength - BALL_RADIUS
  const zLimit = halfWidth - BALL_RADIUS
  const nearCornerPocket =
    Math.abs(ball.x) > halfLength - 0.17 && Math.abs(ball.z) > halfWidth - 0.17
  const nearSidePocket =
    Math.abs(ball.x) < 0.13 && Math.abs(ball.z) > halfWidth - 0.17

  if (!nearCornerPocket && !nearSidePocket) {
    if (ball.x < -xLimit) {
      ball.x = -xLimit
      ball.vx = Math.abs(ball.vx) * 0.78
      ball.vz *= 0.97
    } else if (ball.x > xLimit) {
      ball.x = xLimit
      ball.vx = -Math.abs(ball.vx) * 0.78
      ball.vz *= 0.97
    }

    if (ball.z < -zLimit) {
      ball.z = -zLimit
      ball.vz = Math.abs(ball.vz) * 0.78
      ball.vx *= 0.97
    } else if (ball.z > zLimit) {
      ball.z = zLimit
      ball.vz = -Math.abs(ball.vz) * 0.78
      ball.vx *= 0.97
    }
  }
}

export function simulateShot(
  initialBalls: SnookerBall[],
  input: ShotInput,
): ShotResult {
  if (
    !Number.isFinite(input.angle) ||
    !Number.isFinite(input.power) ||
    !Number.isFinite(input.sideSpin)
  ) {
    throw new Error('Shot controls must be finite numbers.')
  }

  const power = Math.max(1, Math.min(100, input.power))
  const sideSpin = Math.max(-1, Math.min(1, input.sideSpin))
  const balls = initialBalls.map((ball) => ({ ...ball }))
  const cueBall = balls.find((ball) => ball.kind === 'cue' && !ball.potted)

  if (!cueBall) throw new Error('The cue ball is not on the table.')

  const speed = 0.35 + (power / 100) * 3.7
  const directionX = Math.cos(input.angle)
  const directionZ = Math.sin(input.angle)
  cueBall.vx = directionX * speed - directionZ * speed * sideSpin * 0.08
  cueBall.vz = directionZ * speed + directionX * speed * sideSpin * 0.08

  const dt = 1 / 120
  const friction = 0.52
  const pottedBallIds: string[] = []
  const frames = [balls.map((ball) => ({ ...ball }))]
  let firstContactBallId: string | null = null

  for (let step = 0; step < 1800; step += 1) {
    let anyMoving = false

    for (const ball of balls) {
      if (ball.potted) continue

      const speedBeforeFriction = Math.hypot(ball.vx, ball.vz)
      if (speedBeforeFriction > 0) {
        const speedAfterFriction = Math.max(
          0,
          speedBeforeFriction - friction * dt,
        )
        const scale = speedAfterFriction / speedBeforeFriction
        ball.vx *= scale
        ball.vz *= scale
      }

      if (Math.hypot(ball.vx, ball.vz) < 0.012) {
        ball.vx = 0
        ball.vz = 0
        continue
      }

      anyMoving = true
      ball.x += ball.vx * dt
      ball.z += ball.vz * dt
    }

    if (!anyMoving) break

    for (const ball of balls) {
      if (ball.potted) continue
      const pocket = pockets.find(
        ({ x, z, radius }) => Math.hypot(ball.x - x, ball.z - z) < radius,
      )

      if (pocket) {
        ball.potted = true
        ball.vx = 0
        ball.vz = 0
        pottedBallIds.push(ball.id)
      } else {
        reflectAtCushion(ball)
      }
    }

    for (let i = 0; i < balls.length; i += 1) {
      const first = balls[i]
      if (first.potted) continue

      for (let j = i + 1; j < balls.length; j += 1) {
        const second = balls[j]
        if (second.potted) continue

        const dx = second.x - first.x
        const dz = second.z - first.z
        const distance = Math.hypot(dx, dz)
        const minDistance = BALL_RADIUS * 2
        if (distance === 0 || distance >= minDistance) continue

        const normalX = dx / distance
        const normalZ = dz / distance
        const relativeVelocity =
          (second.vx - first.vx) * normalX + (second.vz - first.vz) * normalZ

        if (
          firstContactBallId === null &&
          (first.kind === 'cue' || second.kind === 'cue') &&
          relativeVelocity < 0
        ) {
          firstContactBallId = first.kind === 'cue' ? second.id : first.id
        }

        if (relativeVelocity < 0) {
          const impulse = (-(1 + 0.94) * relativeVelocity) / 2
          first.vx -= impulse * normalX
          first.vz -= impulse * normalZ
          second.vx += impulse * normalX
          second.vz += impulse * normalZ
        }

        const overlap = (minDistance - distance) / 2
        first.x -= normalX * overlap
        first.z -= normalZ * overlap
        second.x += normalX * overlap
        second.z += normalZ * overlap
      }
    }

    if (step % 4 === 3) {
      frames.push(balls.map((ball) => ({ ...ball })))
    }
  }

  for (const ball of balls) {
    ball.vx = 0
    ball.vz = 0
  }

  frames.push(balls.map((ball) => ({ ...ball })))

  return { balls, firstContactBallId, pottedBallIds, frames }
}

export function respotBall(ball: SnookerBall) {
  return {
    ...ball,
    x: ball.spotX,
    z: ball.spotZ,
    vx: 0,
    vz: 0,
    potted: false,
  }
}

export function getColorSpot(kind: Exclude<BallKind, 'cue' | 'red'>) {
  return colorSpots.find((spot) => spot.kind === kind)!
}
