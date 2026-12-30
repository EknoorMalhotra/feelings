import { useMemo, useState } from 'react'
import { MOODS, moodConfig } from '../lib/moods'
import { buildMonthGrid, buildMonthRange, groupEntriesByDay, longestStreakInRange } from '../lib/calendar'
import { useIsShort } from '../hooks/useIsMobile'
import { entrySnippet, extractText } from '../lib/tiptapText'

const YEAR_MONTHS = 12
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

// Phone layout, ported from "Journaling app interface flow – Journal App —
// Mobile.html": a fixed header (view toggle, search, period nav, stats
// strip) over a scrolling body of square mood-tinted day tiles (Monthly) or
// a 3-column grid of mini dot calendars (Annual), with the legend beneath.
// Tapping a day with entries slides up a bottom sheet. Turned sideways there
// isn't room for a fixed header, so header and body scroll together in a
// centred column.
export default function MobileHome({
  entries,
  background,
  textColor,
  onOpenCheckin,
  onOpenEntry,
  showToast,
  toastMoodCfg,
}) {
  const isShort = useIsShort()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [viewMode, setViewMode] = useState('month') // 'month' | 'year'
  const today = new Date()
  const [refDate, setRefDate] = useState({ year: today.getFullYear(), monthIndex: today.getMonth() })
  const [activeDayKey, setActiveDayKey] = useState(null)

  const byDay = useMemo(() => groupEntriesByDay(entries), [entries])
  const isYearView = viewMode === 'year'

  const monthGrid = useMemo(
    () => (isYearView ? null : buildMonthGrid(byDay, refDate.year, refDate.monthIndex)),
    [byDay, isYearView, refDate],
  )
  const monthGrids = useMemo(
    () => (isYearView ? buildMonthRange(byDay, refDate.year, refDate.monthIndex, YEAR_MONTHS) : null),
    [byDay, isYearView, refDate],
  )

  const isAtCurrent = refDate.year === today.getFullYear() && refDate.monthIndex === today.getMonth()
  const periodLabel = isYearView
    ? `${monthYear(monthGrids[0])} – ${monthYear(monthGrids[monthGrids.length - 1])}`
    : monthGrid.label

  // Stats cover the displayed range only (this month, or these 12 months).
  const rangeCells = isYearView ? monthGrids.flatMap((g) => g.cells).filter(Boolean) : monthGrid.cells.filter(Boolean)
  const rangeDaysWithEntry = rangeCells.filter((c) => c.dayEntries.length > 0)
  const periodEntryCount = rangeDaysWithEntry.reduce((sum, c) => sum + c.dayEntries.length, 0)
  const longestStreak = longestStreakInRange(rangeDaysWithEntry.map((c) => c.key))
  const moodTally = new Map()
  for (const c of rangeDaysWithEntry) {
    for (const e of c.dayEntries) moodTally.set(e.mood, (moodTally.get(e.mood) ?? 0) + 1)
  }
  const topMoodValue = [...moodTally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  const topMoodCfg = topMoodValue ? moodConfig(topMoodValue) : null

  const homeStats = [
    { label: 'Entries', value: `${periodEntryCount}` },
    isYearView
      ? { label: 'Months', value: `${monthGrids.filter((g) => g.entryCount > 0).length}` }
      : { label: 'Days', value: `${rangeDaysWithEntry.length}` },
    { label: 'Streak', value: longestStreak === 0 ? '—' : `${longestStreak}d` },
    { label: 'Most felt', value: topMoodCfg ? topMoodCfg.label : '—' },
  ]

  function step(delta) {
    setRefDate((r) => {
      const months = (isYearView ? 12 : 1) * delta
      const d = new Date(r.year, r.monthIndex + months, 1)
      return { year: d.getFullYear(), monthIndex: d.getMonth() }
    })
    setActiveDayKey(null)
  }

  function goToMonth(year, monthIndex, dayKey) {
    setViewMode('month')
    setRefDate({ year, monthIndex })
    setActiveDayKey(dayKey ?? null)
  }

  function toggleSearch() {
    setSearchOpen((o) => !o)
    setSearchQuery('')
  }

  const query = searchQuery.trim().toLowerCase()
  const searchResults = useMemo(() => {
    if (!query) return []
    return entries
      .filter((e) => {
        const title = (e.title || '').toLowerCase()
        const body = extractText(e.body).toLowerCase()
        return title.includes(query) || body.includes(query)
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 8)
      .map((e) => ({
        entry: e,
        dateLabel: new Date(e.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      }))
  }, [entries, query])
  const showSearchResults = searchOpen && query.length > 0
  const noSearchResults = showSearchResults && searchResults.length === 0

  const pendingSyncCount = entries.filter((e) => e.syncStatus === 'pending').length

  const activeDayEntries = activeDayKey
    ? entries.filter((e) => e.day === activeDayKey).sort((a, b) => b.created_at.localeCompare(a.created_at))
    : []

  const column = {
    width: '100%',
    maxWidth: isShort ? 520 : 'none',
    margin: '0 auto',
    boxSizing: 'border-box',
  }

  const muted = textColor + 'CC'
  const faint = textColor + '99'

  const circleBtn = {
    width: 38,
    height: 38,
    borderRadius: '50%',
    border: `1px solid ${faint}`,
    color: textColor,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    cursor: 'pointer',
    flex: 'none',
  }

  const tabStyle = (active) => ({
    fontFamily: "'Inter', sans-serif",
    padding: '6px 14px',
    borderRadius: 999,
    border: 'none',
    fontSize: 11.5,
    fontWeight: 600,
    letterSpacing: 0.3,
    cursor: 'pointer',
    background: active ? '#FBF5EA' : 'transparent',
    color: active ? '#3B4651' : textColor,
  })

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background, animation: 'fadeUp 0.45s ease' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflowY: isShort ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
      <div style={{ ...column, flex: 'none', padding: `max(${isShort ? 16 : 40}px, calc(env(safe-area-inset-top, 0px) + 12px)) 22px 0` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.14)', borderRadius: 999, padding: 3, gap: 2 }}>
            <button type="button" onClick={() => setViewMode('month')} style={tabStyle(!isYearView)}>Monthly</button>
            <button type="button" onClick={() => setViewMode('year')} style={tabStyle(isYearView)}>Annual</button>
          </div>
          <button
            type="button"
            onClick={toggleSearch}
            aria-label={searchOpen ? 'Close search' : 'Search entries'}
            style={{ ...circleBtn, background: searchOpen ? 'rgba(255,255,255,0.18)' : 'transparent' }}
          >
            {searchOpen ? (
              <span aria-hidden="true" style={{ fontSize: 15, lineHeight: 1 }}>✕</span>
            ) : (
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 L21 21" />
              </svg>
            )}
          </button>
        </div>

        {searchOpen && (
          <div style={{ position: 'relative', marginTop: 14, animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#FBF5EA', borderRadius: 14, padding: '12px 16px', boxSizing: 'border-box' }}>
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(59,70,81,0.55)" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 L21 21" />
              </svg>
              <input
                autoFocus
                aria-label="Search entries"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search entries"
                style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: "'Inter', sans-serif", fontSize: 16, color: '#3B4651', flex: 1, minWidth: 0 }}
              />
            </div>
            {showSearchResults && (
              <div style={{ position: 'absolute', top: 56, left: 0, right: 0, background: '#FBF5EA', borderRadius: 16, boxShadow: '0 16px 40px rgba(0,0,0,0.28)', padding: 6, zIndex: 8, maxHeight: '50vh', overflowY: 'auto', boxSizing: 'border-box' }}>
                {searchResults.map(({ entry, dateLabel }) => {
                  const cfg = moodConfig(entry.mood)
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        const [y, m] = entry.day.split('-').map(Number)
                        goToMonth(y, m - 1, entry.day)
                        setSearchQuery('')
                        setSearchOpen(false)
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', minHeight: 52, textAlign: 'left', background: 'none', border: 'none', padding: '10px 12px', borderRadius: 10, cursor: 'pointer', boxSizing: 'border-box' }}
                    >
                      <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: '50%', background: cfg?.color ?? 'rgba(59,70,81,0.2)', flex: 'none' }} />
                      <span style={{ flex: 1, minWidth: 0, display: 'block' }}>
                        <span style={{ display: 'block', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, color: '#2C2620', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {entry.title || 'Untitled entry'}
                        </span>
                        <span style={{ display: 'block', fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#5E6670', marginTop: 2 }}>{dateLabel}</span>
                      </span>
                    </button>
                  )
                })}
                {noSearchResults && (
                  <div style={{ padding: '18px 12px', fontFamily: "'Inter', sans-serif", fontSize: 14, color: '#5E6670', textAlign: 'center' }}>No entries found</div>
                )}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 }}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous" style={{ ...circleBtn, background: 'transparent', fontSize: 18, lineHeight: 1 }}>‹</button>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 600, color: textColor, whiteSpace: 'nowrap', textAlign: 'center' }}>{periodLabel}</div>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={isAtCurrent}
            aria-label="Next"
            style={{ ...circleBtn, background: 'transparent', fontSize: 18, lineHeight: 1, opacity: isAtCurrent ? 0.3 : 0.95, pointerEvents: isAtCurrent ? 'none' : 'auto' }}
          >
            ›
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, marginTop: 14, padding: '12px 14px', background: 'rgba(251,245,234,0.1)', border: '1px solid rgba(251,245,234,0.18)', borderRadius: 16 }}>
          {homeStats.map((st) => (
            <div key={st.label} style={{ minWidth: 0 }}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: muted }}>{st.label}</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 400, color: textColor, marginTop: 3, whiteSpace: 'nowrap' }}>{st.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...column, ...(isShort ? { flex: 'none' } : { flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }), padding: '30px 22px calc(env(safe-area-inset-bottom, 0px) + 104px)' }}>
        {entries.length === 0 ? (
          <div style={{ background: '#FBF5EA', border: '1px solid rgba(59,70,81,0.08)', borderRadius: 22, padding: '40px 24px', textAlign: 'center', boxShadow: '0 2px 20px rgba(59,70,81,0.06)', boxSizing: 'border-box', animation: 'fadeUp 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 22 }}>
              {MOODS.map((m) => (
                <div key={m.value} style={{ width: 12, height: 12, borderRadius: '50%', background: m.color }} />
              ))}
            </div>
            <div style={{ fontFamily: "'Bodoni Moda', serif", fontSize: 24, fontWeight: 500, color: '#2C2620' }}>Nothing here yet</div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: 'rgba(59,70,81,0.6)', marginTop: 10, lineHeight: 1.6 }}>
              Tap the + button below whenever a feeling's worth writing down.
            </div>
          </div>
        ) : (
          <>
            {isYearView ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                {monthGrids.map((grid) => (
                  <button
                    key={`${grid.year}-${grid.monthIndex}`}
                    type="button"
                    onClick={() => goToMonth(grid.year, grid.monthIndex)}
                    aria-label={`${grid.label}, ${grid.entryCount} ${grid.entryCount === 1 ? 'entry' : 'entries'}`}
                    style={{ background: 'rgba(251,245,234,0.12)', border: '1px solid rgba(251,245,234,0.22)', borderRadius: 14, padding: '10px 9px', display: 'flex', flexDirection: 'column', gap: 7, boxSizing: 'border-box', cursor: 'pointer', textAlign: 'left', font: 'inherit', minWidth: 0 }}
                  >
                    <span style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 4, width: '100%' }}>
                      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 0.3, whiteSpace: 'nowrap', color: textColor }}>{fullShort(grid)}</span>
                      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 500, whiteSpace: 'nowrap', color: muted }}>{grid.entryCount === 0 ? '—' : grid.entryCount}</span>
                    </span>
                    <span style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 2, width: '100%' }}>
                      {Array.from({ length: 42 }, (_, i) => grid.cells[i] ?? null).map((cell, i) => {
                        const hasEntry = !!cell && cell.dayEntries.length > 0
                        return (
                          <span
                            key={i}
                            style={{
                              display: 'block',
                              width: '100%',
                              aspectRatio: '1',
                              borderRadius: '50%',
                              background: !cell ? 'transparent' : hasEntry ? cell.moodCfg.color : 'rgba(44,38,32,0.16)',
                              boxShadow: hasEntry ? '0 0 0 0.5px rgba(251,245,234,0.9)' : 'none',
                            }}
                          />
                        )
                      })}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 7, margin: '0 0 8px' }}>
                  {WEEKDAYS.map((wd, i) => (
                    <div key={i} style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: 0.8, textAlign: 'center', color: muted }}>{wd}</div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 7 }}>
                  {monthGrid.cells.map((cell, i) => {
                    if (!cell) return <div key={i} />
                    const hasEntry = cell.dayEntries.length > 0
                    return (
                      <button
                        key={cell.key}
                        type="button"
                        onClick={hasEntry ? () => setActiveDayKey(cell.key) : undefined}
                        aria-label={hasEntry ? `${cell.day}: ${cell.latest.title || 'Untitled entry'}, felt ${cell.moodCfg.label}` : `${cell.day}: no entry`}
                        style={{
                          position: 'relative',
                          aspectRatio: '1',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0,
                          borderRadius: 10,
                          background: hasEntry ? cell.moodCfg.color + '80' : 'rgba(251,245,234,0.1)',
                          border: 'none',
                          boxShadow: cell.isToday ? '0 0 0 2px rgba(255,255,255,0.95)' : hasEntry ? 'none' : 'inset 0 0 0 1px rgba(251,245,234,0.14)',
                          cursor: hasEntry ? 'pointer' : 'default',
                          boxSizing: 'border-box',
                          font: 'inherit',
                          minWidth: 0,
                        }}
                      >
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: hasEntry ? '#1F1A15' : textColor, fontWeight: cell.isToday ? 700 : hasEntry ? 600 : 500 }}>
                          {cell.day}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </>
            )}

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px 18px', marginTop: 24 }}>
              {MOODS.map((m) => (
                <div key={m.value} style={{ display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, color: muted }}>
                  <span aria-hidden="true" style={{ width: 11, height: 11, borderRadius: 3, background: m.color, flex: 'none' }} />
                  {m.label}
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, color: muted }}>
                <span aria-hidden="true" style={{ width: 11, height: 11, borderRadius: 3, background: 'rgba(251,245,234,0.12)', boxShadow: 'inset 0 0 0 1px rgba(251,245,234,0.3)', flex: 'none' }} />
                No entry
              </div>
            </div>
          </>
        )}
      </div>
      </div>

      {showToast && (
        <div
          role="status"
          style={{
            position: 'absolute',
            top: 'calc(env(safe-area-inset-top, 0px) + 14px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 15,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#2C2620',
            color: '#FBF5EA',
            fontFamily: "'Inter', sans-serif",
            fontSize: 13,
            fontWeight: 500,
            padding: '12px 20px',
            borderRadius: 999,
            boxShadow: '0 14px 32px rgba(0,0,0,0.28)',
            animation: 'fadeUp 0.3s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: '50%', background: toastMoodCfg?.color ?? '#D9A02E', flexShrink: 0 }} />
          Feelings acknowledged!
        </div>
      )}

      {pendingSyncCount > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 'calc(env(safe-area-inset-left, 0px) + 20px)',
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 38px)',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: '#FBF5EA',
            border: '1px solid rgba(59,70,81,0.1)',
            borderRadius: 999,
            padding: '10px 16px',
            fontFamily: "'Inter', sans-serif",
            fontSize: 12,
            fontWeight: 500,
            color: 'rgba(59,70,81,0.6)',
            boxShadow: '0 2px 10px rgba(59,70,81,0.08)',
            animation: 'fadeUp 0.3s ease',
          }}
        >
          <div style={{ width: 12, height: 12, border: '2px solid rgba(59,70,81,0.2)', borderTopColor: '#B46A4F', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Syncing to Drive…
        </div>
      )}

      <button
        type="button"
        onClick={onOpenCheckin}
        aria-label="New entry"
        style={{
          position: 'absolute',
          right: 'calc(env(safe-area-inset-right, 0px) + 20px)',
          bottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)',
          zIndex: 10,
          width: 62,
          height: 62,
          borderRadius: '50%',
          background: '#FBF5EA',
          border: 'none',
          color: '#3B4651',
          fontSize: 30,
          fontWeight: 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          lineHeight: 1,
          boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
        }}
      >
        +
      </button>

      {activeDayEntries.length > 0 && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 18 }}>
          <button
            type="button"
            onClick={() => setActiveDayKey(null)}
            aria-label="Close entry"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', padding: 0, background: 'rgba(20,16,12,0.45)', cursor: 'pointer', animation: 'fadeIn 0.2s ease' }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              maxHeight: '70dvh',
              overflowY: 'auto',
              background: '#FBF5EA',
              borderRadius: '24px 24px 0 0',
              padding: '10px 24px calc(env(safe-area-inset-bottom, 0px) + 32px)',
              boxShadow: '0 -18px 44px rgba(0,0,0,0.24)',
              animation: 'sheetUp 0.3s cubic-bezier(.2,.8,.2,1)',
              boxSizing: 'border-box',
            }}
          >
            <div aria-hidden="true" style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(59,70,81,0.2)', margin: '0 auto 20px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {activeDayEntries.map((entry, i) => {
                const cfg = moodConfig(entry.mood)
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onOpenEntry(entry)}
                    style={{ background: 'none', border: 'none', padding: 0, paddingTop: i > 0 ? 18 : 0, borderTop: i > 0 ? '1px solid rgba(59,70,81,0.1)' : 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                      <span aria-hidden="true" style={{ width: 13, height: 13, borderRadius: '50%', background: cfg?.color ?? 'rgba(59,70,81,0.2)', flex: 'none' }} />
                      <div style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 18, color: '#2C2620' }}>{entry.title || 'Untitled entry'}</div>
                    </div>
                    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12.5, color: '#6B7178', marginTop: 9, lineHeight: 1.55 }}>{entrySnippet(entry)}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// "Nov 2026", used for the Annual range label.
function monthYear(grid) {
  return new Date(grid.year, grid.monthIndex, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' })
}

// "Nov 26" → "Nov '26", the design's compact month label.
function fullShort(grid) {
  return grid.shortLabel.replace(' ', " '")
}
