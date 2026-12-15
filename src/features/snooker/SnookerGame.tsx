import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Link } from '@tanstack/react-router'
import { BALL_RADIUS, TABLE_LENGTH, TABLE_WIDTH } from './physics.ts'
import type { BallKind, SnookerBall } from './physics.ts'
import {
  createSnookerGame,
  getSnookerTarget,
  takeAiTurn,
  playSnookerShot,
} from './rules.ts'
import type { AiDifficulty, SnookerGameState } from './rules.ts'

const ballColors: Record<BallKind, string> = {
  cue: '#f6f1dc',
  red: '#c71f2d',
  yellow: '#efd22d',
  green: '#178847',
  brown: '#7a4028',
  blue: '#2383e4',
  pink: '#ed83ad',
  black: '#151515',
}

function SnookerBallMesh({ ball }: { ball: SnookerBall }) {
  if (ball.potted) return null

  return (
    <mesh castShadow position={[ball.x, BALL_RADIUS, ball.z]} receiveShadow>
      <sphereGeometry args={[BALL_RADIUS, 24, 18]} />
      <meshStandardMaterial
        color={ballColors[ball.kind]}
        metalness={0.04}
        roughness={0.2}
      />
    </mesh>
  )
}

function SnookerTable({
  game,
  angle,
}: {
  game: SnookerGameState
  angle: number
}) {
  const halfLength = TABLE_LENGTH / 2
  const halfWidth = TABLE_WIDTH / 2
  const cue = game.balls.find((ball) => ball.kind === 'cue' && !ball.potted)
  const cueRotation = Math.PI / 2 - angle

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight
        castShadow
        intensity={2.2}
        position={[0, 4.5, 1.5]}
        shadow-mapSize-height={1024}
        shadow-mapSize-width={1024}
      />
      <mesh position={[0, -0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#101714" roughness={0.96} />
      </mesh>
      <mesh position={[0, -0.11, 0]} receiveShadow>
        <boxGeometry args={[3.9, 0.2, 2.12]} />
        <meshStandardMaterial color="#5a331c" roughness={0.38} />
      </mesh>
      <mesh
        position={[0, 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[TABLE_LENGTH, TABLE_WIDTH]} />
        <meshStandardMaterial color="#176b43" roughness={0.94} />
      </mesh>
      {[-0.925, 0.925].flatMap((z) =>
        [-0.92, 0.92].map((x) => (
          <mesh key={`rail-${z}-${x}`} position={[x, 0.085, z]} receiveShadow>
            <boxGeometry args={[1.58, 0.13, 0.15]} />
            <meshStandardMaterial color="#124d34" roughness={0.62} />
          </mesh>
        )),
      )}
      {[-1, 1].flatMap((side) =>
        [-0.78, 0.78].map((z) => (
          <mesh
            key={`end-rail-${side}-${z}`}
            position={[side * (halfLength + 0.08), 0.085, z * 0.5]}
            receiveShadow
          >
            <boxGeometry args={[0.15, 0.13, 0.78]} />
            <meshStandardMaterial color="#124d34" roughness={0.62} />
          </mesh>
        )),
      )}
      {[-halfLength, 0, halfLength].flatMap((x) =>
        [-halfWidth, halfWidth].map((z) => (
          <mesh key={`pocket-${x}-${z}`} position={[x, 0.013, z]}>
            <cylinderGeometry args={[0.09, 0.09, 0.012, 28]} />
            <meshStandardMaterial color="#080b09" roughness={0.98} />
          </mesh>
        )),
      )}
      {[-1, 1].flatMap((side) =>
        [-1, 1].map((end) => (
          <mesh
            key={`leg-${side}-${end}`}
            position={[end * 1.48, -0.38, side * 0.66]}
            castShadow
          >
            <boxGeometry args={[0.2, 0.52, 0.2]} />
            <meshStandardMaterial color="#452717" roughness={0.48} />
          </mesh>
        )),
      )}
      {game.balls.map((ball) => (
        <SnookerBallMesh key={ball.id} ball={ball} />
      ))}
      {cue && game.status === 'playing' && game.currentPlayer === 'player' && (
        <group position={[cue.x, 0, cue.z]} rotation={[0, cueRotation, 0]}>
          <mesh position={[0, 0.012, 0.42]}>
            <boxGeometry args={[0.008, 0.004, 0.76]} />
            <meshBasicMaterial color="#e2d38e" transparent opacity={0.62} />
          </mesh>
          <mesh position={[0, 0.025, -0.61]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.02, 1.12, 10]} />
            <meshStandardMaterial color="#cda969" roughness={0.45} />
          </mesh>
        </group>
      )}
    </>
  )
}

function scoreLabel(player: 'player' | 'ai') {
  return player === 'player' ? 'You' : 'Computer opponent'
}

export function SnookerGame() {
  const [game, setGame] = useState(createSnookerGame)
  const [difficulty, setDifficulty] = useState<AiDifficulty>('medium')
  const [angleDegrees, setAngleDegrees] = useState(-3.5)
  const [power, setPower] = useState(42)
  const [sideSpin, setSideSpin] = useState(0)
  const [actionError, setActionError] = useState('')
  const [sceneReady, setSceneReady] = useState(false)
  const [animatedBalls, setAnimatedBalls] = useState<SnookerBall[] | null>(null)

  useEffect(() => {
    setSceneReady(true)
  }, [])

  useEffect(() => {
    if (
      game.status !== 'playing' ||
      game.currentPlayer !== 'ai' ||
      game.shotFrames
    ) {
      return
    }

    const timer = window.setTimeout(() => {
      setGame((current) => takeAiTurn(current, difficulty))
    }, 850)

    return () => window.clearTimeout(timer)
  }, [difficulty, game])

  useEffect(() => {
    const frames = game.shotFrames
    if (!frames?.length) {
      setAnimatedBalls(null)
      return
    }

    let frameIndex = 0
    setAnimatedBalls(frames[frameIndex])
    const timer = window.setInterval(() => {
      frameIndex += 1
      if (frameIndex >= frames.length) {
        window.clearInterval(timer)
        setAnimatedBalls(null)
        setGame((current) =>
          current.shotFrames === frames
            ? { ...current, shotFrames: null }
            : current,
        )
        return
      }

      setAnimatedBalls(frames[frameIndex])
    }, 1000 / 30)

    return () => window.clearInterval(timer)
  }, [game.shotFrames])

  function takeShot() {
    try {
      setActionError('')
      setGame((current) =>
        playSnookerShot(current, 'player', {
          angle: (angleDegrees * Math.PI) / 180,
          power,
          sideSpin,
        }),
      )
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'The shot could not be played.',
      )
    }
  }

  const target = getSnookerTarget(game)
  const playerTurn =
    game.status === 'playing' &&
    game.currentPlayer === 'player' &&
    !game.shotFrames
  const sceneGame = animatedBalls ? { ...game, balls: animatedBalls } : game

  return (
    <section className="container snooker-page">
      <div className="whot-page-heading">
        <div>
          <span className="section-kicker">SNOOKER · 3D local practice</span>
          <h1>Read the table.</h1>
          <p>
            Line up your shot and play a complete frame against the computer.
          </p>
        </div>
        <Link className="text-link" to="/games/snooker">
          Game details <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="whot-notice">
        Local practice only. This frame is not online, authoritative, saved, or
        connected to coins or money.
      </div>

      <div className="snooker-scoreboard">
        {(['player', 'ai'] as const).map((player) => (
          <div
            className={`snooker-score${game.currentPlayer === player && game.status === 'playing' ? ' snooker-score-active' : ''}`}
            key={player}
          >
            <span>{scoreLabel(player)}</span>
            <strong>{game.scores[player]}</strong>
          </div>
        ))}
        <div className="snooker-target">
          <span>On</span>
          <strong>{target === 'color' ? 'Any colour' : target}</strong>
        </div>
        <div className="snooker-target">
          <span>Reds remaining</span>
          <strong>{game.redsRemaining}</strong>
        </div>
      </div>

      <div className="snooker-game-layout">
        <div className="snooker-table-shell">
          {sceneReady ? (
            <Canvas
              aria-label="Three-dimensional snooker table"
              camera={{ fov: 40, position: [0, 4.2, 4.5] }}
              dpr={[1, 1.5]}
              frameloop="demand"
              shadows="basic"
            >
              <SnookerTable
                angle={(angleDegrees * Math.PI) / 180}
                game={sceneGame}
              />
            </Canvas>
          ) : (
            <div aria-live="polite" className="snooker-loading">
              Preparing the table…
            </div>
          )}
        </div>

        <aside aria-label="Snooker controls" className="snooker-controls">
          <div className="snooker-turn">
            <span className="section-kicker">FRAME STATUS</span>
            <strong aria-live="polite">{game.message}</strong>
          </div>
          <label className="snooker-control">
            <span>
              <strong>Aim</strong>
              <output>{angleDegrees}°</output>
            </span>
            <input
              aria-label="Aim angle"
              disabled={!playerTurn}
              max="55"
              min="-55"
              onChange={(event) => setAngleDegrees(Number(event.target.value))}
              type="range"
              value={angleDegrees}
            />
          </label>
          <label className="snooker-control">
            <span>
              <strong>Shot power</strong>
              <output>{power}%</output>
            </span>
            <input
              aria-label="Shot power"
              disabled={!playerTurn}
              max="100"
              min="8"
              onChange={(event) => setPower(Number(event.target.value))}
              type="range"
              value={power}
            />
          </label>
          <label className="snooker-control">
            <span>
              <strong>Side spin</strong>
              <output>
                {sideSpin === 0 ? 'None' : sideSpin < 0 ? 'Left' : 'Right'}
              </output>
            </span>
            <input
              aria-label="Side spin"
              disabled={!playerTurn}
              max="1"
              min="-1"
              onChange={(event) => setSideSpin(Number(event.target.value))}
              step="0.1"
              type="range"
              value={sideSpin}
            />
          </label>
          <label className="difficulty-picker snooker-difficulty">
            <span>AI difficulty</span>
            <select
              disabled={!playerTurn}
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
          {actionError && (
            <p className="snooker-error" role="alert">
              {actionError}
            </p>
          )}
          {game.status === 'over' ? (
            <button
              className="button button-primary snooker-action"
              onClick={() => {
                setGame(createSnookerGame())
                setAngleDegrees(-3.5)
                setPower(42)
                setSideSpin(0)
              }}
              type="button"
            >
              Start a new frame
            </button>
          ) : (
            <button
              className="button button-primary snooker-action"
              disabled={!playerTurn}
              onClick={takeShot}
              type="button"
            >
              {playerTurn ? 'Take shot' : 'Opponent playing…'}
            </button>
          )}
          <p className="snooker-hint">
            {game.needsColor && game.redsRemaining > 0
              ? 'Pot a colour next. It will be respotted.'
              : game.redsRemaining > 0
                ? 'Pot a red, then a colour. Reds stay down.'
                : 'Clear the colours in order to finish the frame.'}
          </p>
        </aside>
      </div>
    </section>
  )
}
