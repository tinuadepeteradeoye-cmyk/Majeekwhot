import { createFileRoute } from '@tanstack/react-router'
import { SnookerGame } from '#/features/snooker/SnookerGame'

export const Route = createFileRoute('/play/snooker')({
  component: SnookerGame,
})
