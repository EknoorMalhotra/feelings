import { color } from './theme.js'

// Ported verbatim from the HTML prototype's moodConfig() — terracotta / amber / olive.
export const MOODS = [
  { value: 1, label: 'Low', color: color.terracotta, iconPath: 'M20,34 L44,34' },
  { value: 2, label: 'Good', color: color.amber, iconPath: 'M18,28 Q32,42 46,28' },
  {
    value: 3,
    label: 'Great',
    color: color.olive,
    iconPath: 'M17,26 Q32,46 47,26 Q32,35 17,26 Z',
  },
]

export function moodConfig(value) {
  return MOODS.find((m) => m.value === value) ?? null
}
