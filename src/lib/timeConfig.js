import { timeOfDay } from './theme.js'

// Ported verbatim from the HTML prototype's getTimeConfig()/getTimeKeyForHour().
export function getTimeKeyForHour(hour) {
  if (hour < 12) return 'morning'
  if (hour < 18) return 'noon'
  return 'evening'
}

const TIME_CONFIGS = {
  morning: {
    greeting: 'Good morning',
    ...timeOfDay.morning,
  },
  noon: {
    greeting: 'Good afternoon',
    ...timeOfDay.noon,
  },
  evening: {
    greeting: 'Good evening',
    ...timeOfDay.evening,
  },
}

export function getTimeConfig(key) {
  return TIME_CONFIGS[key]
}
