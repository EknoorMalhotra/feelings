import { moodConfig } from './moods'
import { pad, daysInMonth, todayKey } from './dateUtils'

// Groups entries by day, each list sorted most-recent-first.
export function groupEntriesByDay(entries) {
  const byDay = new Map()
  for (const entry of entries) {
    const list = byDay.get(entry.day) ?? []
    list.push(entry)
    byDay.set(entry.day, list)
  }
  for (const list of byDay.values()) {
    list.sort((a, b) => b.created_at.localeCompare(a.created_at))
  }
  return byDay
}

// Builds one calendar month's day cells (padded to a multiple of 7 with
// leading/trailing nulls), given a Map from groupEntriesByDay. Each cell's
// mood reflects that day's most recent entry.
export function buildMonthGrid(byDay, year, monthIndex) {
  const monthDate = new Date(year, monthIndex, 1)
  const label = monthDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })
  const shortLabel = monthDate.toLocaleString('en-US', { month: 'short', year: '2-digit' })
  const today = todayKey()
  const firstDow = new Date(year, monthIndex, 1).getDay()
  const totalDays = daysInMonth(year, monthIndex)

  const cells = []
  for (let k = 0; k < firstDow; k++) cells.push(null)

  let entryCount = 0
  for (let d = 1; d <= totalDays; d++) {
    const key = `${year}-${pad(monthIndex + 1)}-${pad(d)}`
    const dayEntries = byDay.get(key) ?? []
    entryCount += dayEntries.length
    const latest = dayEntries[0] ?? null
    cells.push({
      day: d,
      key,
      dayEntries,
      latest,
      moodCfg: latest ? moodConfig(latest.mood) : null,
      isToday: key === today,
    })
  }
  while (cells.length % 7 !== 0) cells.push(null)

  return { label, shortLabel, year, monthIndex, cells, entryCount }
}

// Returns `count` consecutive month grids ending at (year, monthIndex)
// inclusive, oldest first — e.g. buildMonthRange(byDay, y, m, 13) gives
// M-12 through M-0. Takes a Map from groupEntriesByDay.
export function buildMonthRange(byDay, year, monthIndex, count) {
  const blocks = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex - i, 1)
    blocks.push(buildMonthGrid(byDay, d.getFullYear(), d.getMonth()))
  }
  return blocks
}

// Longest run of consecutive calendar days within an arbitrary set of
// 'YYYY-MM-DD' keys — used to score a Month/Year view's displayed range,
// as opposed to computeStreak's always-anchored-to-today count.
export function longestStreakInRange(dayKeys) {
  let streak = 0
  let best = 0
  let cursor = null
  for (const k of [...dayKeys].sort()) {
    const d = new Date(`${k}T00:00:00`)
    streak = cursor && d - cursor === 86400000 ? streak + 1 : 1
    cursor = d
    if (streak > best) best = streak
  }
  return best
}
