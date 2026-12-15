import { createFileRoute } from '@tanstack/react-router'
import { WhotGame } from '#/features/whot/WhotGame'

export const Route = createFileRoute('/play/whot')({
  component: WhotGame,
})
