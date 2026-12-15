export const games = [
  {
    id: 'whot',
    name: 'WHOT',
    category: 'Classic card game',
    description:
      'Bring the table together with a lively, locally loved game of pattern, pace, and smart card play.',
    accent: '#e5c779',
    glow: 'rgb(168 127 48 / 14%)',
    symbol: 'W',
    path: '/games/whot' as const,
  },
  {
    id: 'snooker',
    name: 'Snooker',
    category: 'Precision sport',
    description:
      'Read the angles, plan the next color, and take your time around the table.',
    accent: '#a3d8ad',
    glow: 'rgb(51 128 79 / 16%)',
    symbol: '8',
    path: '/games/snooker' as const,
  },
  {
    id: 'table-tennis',
    name: 'Table Tennis',
    category: 'Quick reflexes',
    description:
      'Fast rallies reward sharp timing, steady placement, and a cool return.',
    accent: '#e6a477',
    glow: 'rgb(145 77 42 / 16%)',
    symbol: '↗',
    path: '/games/table-tennis' as const,
  },
] as const

export type GameId = (typeof games)[number]['id']
