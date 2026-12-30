import { useMemo, useState } from 'react'
import { MOODS, moodConfig } from '../lib/moods'
import { buildMonthGrid, buildMonthRange, groupEntriesByDay, longestStreakInRange } from '../lib/calendar'
import { entrySnippet, extractText } from '../lib/tiptapText'
import useIsMobile from '../hooks/useIsMobile'
import MonthGrid from './home/MonthGrid'
import YearView from './home/YearView'

const YEAR_MONTHS = 13 // M-12 through M-0

// Ported from Feelings_4Sep_UI.html's home screen: full-bleed flex column
// (controls, stats, grid, legend) that fills the viewport exactly, and only
// scrolls when the window is too short for a readable calendar, with the calendar sitting directly on the time-of-day
// gradient instead of inside a cream card.
export default function DesktopHome({
  entries,
  background,
  textColor,
  onOpenCheckin,
  onOpenEntry,
  showToast,
  toastMoodCfg,
}) {
  const isMobile = useIsMobile()
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState('month') // 'month' | 'year'
  const today = new Date()
  const [refDate, setRefDate] = useState({ year: today.getFullYear(), monthIndex: today.getMonth() })
  const [activeDayKey, setActiveDayKey] = useState(null)

  const byDay = useMemo(() => groupEntriesByDay(entries), [entries])

  const monthGrid = useMemo(
    () => (viewMode === 'month' ? buildMonthGrid(byDay, refDate.year, refDate.monthIndex) : null),
    [byDay, viewMode, refDate],
  )
  const monthGrids = useMemo(
    () => (viewMode === 'year' ? buildMonthRange(byDay, refDate.year, refDate.monthIndex, YEAR_MONTHS) : null),
    [byDay, viewMode, refDate],
  )

  const isAtCurrent = refDate.year === today.getFullYear() && refDate.monthIndex === today.getMonth()
  const isYearView = viewMode === 'year'
  const periodLabel = isYearView
    ? `${monthGrids[0].shortLabel} – ${monthGrids[monthGrids.length - 1].shortLabel}`
    : monthGrid.label

  // Stats are scoped to the displayed range (this month, or these 13
  // months) rather than all-time — matches Feelings_4Sep_UI.html's
  // renderVals(), which recomputes homeStats from rangeKeys each render.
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
    { label: 'ENTRIES', value: `${periodEntryCount}` },
    { label: isYearView ? 'MONTHS ACTIVE' : 'DAYS JOURNALED', value: isYearView ? `${monthGrids.filter((g) => g.entryCount > 0).length}` : `${rangeDaysWithEntry.length}` },
    { label: 'LONGEST STREAK', value: longestStreak === 0 ? '—' : `${longestStreak}d` },
    { label: 'MOST FELT', value: topMoodCfg ? topMoodCfg.label : '—' },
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
        dateLabel: new Date(e.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }))
  }, [entries, query])
  const showSearchResults = query.length > 0
  const noSearchResults = showSearchResults && searchResults.length === 0

  const pendingSyncCount = entries.filter((e) => e.syncStatus === 'pending').length

  const activeDayEntries = activeDayKey
    ? entries
        .filter((e) => e.day === activeDayKey)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
    : []

  const homeTextColorMuted = textColor + 'B3'
  const homeTextColorFaint = textColor + '80'

  const navBtnStyle = {
    width: isMobile ? 38 : 30,
    height: isMobile ? 38 : 30,
    borderRadius: '50%',
    border: `1px solid ${homeTextColorFaint}`,
    background: 'transparent',
    color: textColor,
    fontFamily: "'Inter', sans-serif",
    fontSize: 14,
    lineHeight: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 'none',
    transition: 'opacity 0.15s ease',
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        animation: 'fadeUp 0.5s ease',
        background,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          padding: isMobile
            ? 'calc(14px + env(safe-area-inset-top, 0px)) 16px calc(88px + env(safe-area-inset-bottom, 0px))'
            : '18px 24px 12px',
          boxSizing: 'border-box',
        }}
      >
      <div style={{ flex: 'none', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 28, rowGap: 12, marginBottom: 14 }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', flexWrap: 'wrap', gap: isMobile ? 12 : '14px 22px', minWidth: 0 }}>
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.16)', borderRadius: 999, padding: 4, gap: 4 }}>
            {['month', 'year'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                style={{
                  fontFamily: "'Inter', sans-serif",
                  flex: isMobile ? 1 : 'none',
                  padding: isMobile ? '11px 22px' : '9px 22px',
                  borderRadius: 999,
                  border: 'none',
                  fontSize: 12.5,
                  fontWeight: 600,
                  letterSpacing: 0.4,
                  cursor: 'pointer',
                  background: viewMode === mode ? '#FBF5EA' : 'transparent',
                  color: viewMode === mode ? '#3B4651' : homeTextColorMuted,
                  transition: 'background 0.15s ease, color 0.15s ease',
                }}
              >
                {mode === 'month' ? 'Monthly' : 'Annual'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'space-between' : 'flex-start', gap: 12 }}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous" style={{ ...navBtnStyle, cursor: 'pointer' }}>
              ‹
            </button>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 17, fontWeight: 600, color: textColor, minWidth: isMobile ? 0 : isYearView ? 190 : 150, flex: isMobile ? 1 : 'none', whiteSpace: 'nowrap', textAlign: 'center' }}>
              {periodLabel}
            </div>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={isAtCurrent}
              aria-label="Next"
              style={{ ...navBtnStyle, opacity: isAtCurrent ? 0.35 : 1, cursor: isAtCurrent ? 'default' : 'pointer' }}
            >
              ›
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: isMobile ? 'none' : '0 1 auto', justifyContent: 'flex-end' }}>
          <div style={{ position: 'relative', flex: isMobile ? '1 1 auto' : '0 1 230px', minWidth: isMobile ? 0 : 150 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: '#FBF5EA',
                border: '1px solid rgba(59,70,81,0.1)',
                borderRadius: 999,
                padding: '11px 18px',
                width: '100%',
                maxWidth: isMobile ? 'none' : 230,
                minWidth: isMobile ? 0 : 150,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: 13, height: 13, border: '1.6px solid rgba(59,70,81,0.4)', borderRadius: '50%', position: 'relative', flex: 'none' }}>
                <div style={{ position: 'absolute', width: 6, height: 1.6, background: 'rgba(59,70,81,0.4)', transform: 'rotate(45deg)', bottom: -4, right: -4 }} />
              </div>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search entries"
                style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: "'Inter', sans-serif", fontSize: isMobile ? 16 : 13, color: '#3B4651', flex: 1, minWidth: 0 }}
              />
            </div>

            {showSearchResults && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  right: 0,
                  left: isMobile ? 0 : 'auto',
                  width: isMobile ? 'auto' : 'min(320px, 90vw)',
                  background: '#FBF5EA',
                  borderRadius: 16,
                  boxShadow: '0 16px 40px rgba(59,70,81,0.22)',
                  padding: 8,
                  zIndex: 8,
                  maxHeight: 340,
                  overflowY: 'auto',
                  boxSizing: 'border-box',
                }}
              >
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
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        width: '100%',
                        textAlign: 'left',
                        background: 'none',
                        border: 'none',
                        padding: '10px 12px',
                        borderRadius: 10,
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: cfg?.color ?? 'rgba(59,70,81,0.2)', flex: 'none' }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, color: '#2C2620', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {entry.title || 'Untitled entry'}
                        </div>
                        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: 'rgba(59,70,81,0.5)', marginTop: 2 }}>{dateLabel}</div>
                      </div>
                    </button>
                  )
                })}
                {noSearchResults && (
                  <div style={{ padding: '18px 12px', fontFamily: "'Inter', sans-serif", fontSize: 13, color: 'rgba(59,70,81,0.5)', textAlign: 'center' }}>
                    No entries found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {entries.length === 0 ? (
        <div style={{ flex: '1 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              maxWidth: 640,
              width: '100%',
              background: '#FBF5EA',
              border: '1px solid rgba(59,70,81,0.08)',
              borderRadius: 22,
              padding: 'clamp(32px, 10vw, 64px) clamp(20px, 6vw, 40px)',
              textAlign: 'center',
              boxShadow: '0 2px 20px rgba(59,70,81,0.06)',
              boxSizing: 'border-box',
              animation: 'fadeUp 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 22 }}>
              {MOODS.map((m) => (
                <div key={m.value} style={{ width: 12, height: 12, borderRadius: '50%', background: m.color }} />
              ))}
            </div>
            <div style={{ fontFamily: "'Bodoni Moda', serif", fontSize: 24, fontWeight: 500, color: '#2C2620' }}>
              Nothing here yet
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: 'rgba(59,70,81,0.6)', marginTop: 10, lineHeight: 1.6 }}>
              Tap the + button below whenever a feeling's worth writing down.
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={isMobile ? { flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px 16px', marginBottom: 12 } : { flex: 'none', display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: '10px 40px', marginBottom: 12 }}>
            {homeStats.map((st) => (
              <div key={st.label}>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: 1.4, whiteSpace: 'nowrap', color: homeTextColorFaint }}>
                  {st.label}
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: isMobile ? 17 : 20, fontWeight: 600, color: textColor, marginTop: isMobile ? 2 : 4 }}>
                  {st.value}
                </div>
              </div>
            ))}
          </div>

          {isYearView ? (
            <YearView
              isMobile={isMobile}
              monthGrids={monthGrids}
              textColor={textColor}
              onHeaderClick={(grid) => goToMonth(grid.year, grid.monthIndex)}
              onDayClick={(grid, cell) => goToMonth(grid.year, grid.monthIndex, cell.key)}
            />
          ) : (
            <MonthGrid
              isMobile={isMobile}
              grid={monthGrid}
              textColor={textColor}
              activeDayKey={activeDayKey}
              onDayClick={(cell) => setActiveDayKey((k) => (k === cell.key ? null : cell.key))}
            />
          )}

          <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: isMobile ? '6px 14px' : 22, marginTop: 12, flexWrap: 'wrap' }}>
            {MOODS.map((m) => (
              <div key={m.value} style={{ display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', fontFamily: "'Inter', sans-serif", fontSize: 11.5, fontWeight: 500, color: homeTextColorMuted }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: m.color, boxShadow: '0 0 0 1.5px rgba(251,245,234,0.9)', flex: 'none' }} />
                {m.label}
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', fontFamily: "'Inter', sans-serif", fontSize: 11.5, fontWeight: 500, color: homeTextColorFaint }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(44,38,32,0.16)', boxShadow: '0 0 0 1.5px rgba(251,245,234,0.55)', flex: 'none' }} />
              No entry
            </div>
          </div>
        </>
      )}
      </div>

      {activeDayEntries.length > 0 && (
        <div
          style={{
            position: 'absolute',
            left: isMobile ? 16 : 40,
            right: isMobile ? 16 : 'auto',
            bottom: isMobile ? 'calc(88px + env(safe-area-inset-bottom, 0px))' : 64,
            width: isMobile ? 'auto' : 330,
            maxWidth: isMobile ? 'none' : 'calc(100vw - 80px)',
            maxHeight: isMobile ? '50dvh' : '60vh',
            overflowY: 'auto',
            background: '#FBF5EA',
            borderRadius: 18,
            padding: '20px 24px',
            boxShadow: '0 18px 44px rgba(0,0,0,0.24)',
            animation: 'fadeUp 0.3s ease',
            boxSizing: 'border-box',
            zIndex: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {activeDayEntries.map((entry, i) => {
            const cfg = moodConfig(entry.mood)
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onOpenEntry(entry)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  paddingTop: i > 0 ? 18 : 0,
                  borderTop: i > 0 ? '1px solid rgba(59,70,81,0.1)' : 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div style={{ width: 13, height: 13, borderRadius: '50%', background: cfg?.color ?? 'rgba(59,70,81,0.2)', flex: 'none' }} />
                  <div style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 18, color: '#2C2620' }}>{entry.title || 'Untitled entry'}</div>
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12.5, color: 'rgba(59,70,81,0.62)', marginTop: 9, lineHeight: 1.55 }}>
                  {entrySnippet(entry)}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {showToast && (
        <div
          style={{
            position: 'absolute',
            top: isMobile ? 'calc(20px + env(safe-area-inset-top, 0px))' : 40,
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
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: toastMoodCfg?.color ?? '#D9A02E', flexShrink: 0 }} />
          Feelings acknowledged!
        </div>
      )}

      {pendingSyncCount > 0 && (
        <div
          style={{
            position: 'absolute',
            left: isMobile ? 16 : 56,
            bottom: isMobile ? 'calc(30px + env(safe-area-inset-bottom, 0px))' : 56,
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
          <div
            style={{
              width: 12,
              height: 12,
              border: '2px solid rgba(59,70,81,0.2)',
              borderTopColor: '#B46A4F',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          Syncing to Drive…
        </div>
      )}

      <button
        type="button"
        onClick={onOpenCheckin}
        aria-label="New entry"
        style={{
          position: 'absolute',
          right: isMobile ? 20 : 56,
          bottom: isMobile ? 'calc(20px + env(safe-area-inset-bottom, 0px))' : 56,
          zIndex: 10,
          width: isMobile ? 56 : 62,
          height: isMobile ? 56 : 62,
          borderRadius: '50%',
          background,
          border: '2px solid #FBF5EA',
          color: '#FBF5EA',
          fontSize: 26,
          fontWeight: 400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          lineHeight: 1,
          transition: 'transform 0.2s ease',
        }}
      >
        +
      </button>
    </div>
  )
}
