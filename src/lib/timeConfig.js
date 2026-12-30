import { timeOfDay } from './theme.js'

// Local testing only: /?time=morning, noon or evening shows that background.
// Never part of the published app.
const previewTime = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('time') : null

export function getTimeKeyForHour(hour) {
  if (previewTime && Object.hasOwn(TIME_CONFIGS, previewTime)) return previewTime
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
