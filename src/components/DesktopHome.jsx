import PlusIcon from './PlusIcon'
import { useMemo, useState } from 'react'
import { MOODS, moodConfig } from '../lib/moods'
import { buildMonthGrid, buildMonthRange, groupEntriesByDay, longestStreakInRange } from '../lib/calendar'
import { entrySnippet, extractText } from '../lib/tiptapText'
import MonthGrid from './home/MonthGrid'
import YearView from './home/YearView'
import { color, slateAt, espressoAt, whiteAt, font, radius, shadow, size, space, onGradient } from '../lib/theme'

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

  const homeTextColorMuted = textColor + onGradient.desktop.muted
  const homeTextColorFaint = textColor + onGradient.desktop.faint

  const navBtnStyle = {
    width: 30,
    height: 30,
    borderRadius: radius.circle,
    border: `1px solid ${homeTextColorFaint}`,
    background: 'transparent',
    color: textColor,
    fontFamily: font.ui,
    fontSize: size.body,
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
          padding: '18px 24px 12px',
          boxSizing: 'border-box',
        }}
      >
      <div style={{ flex: 'none', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 28, rowGap: space.md, marginBottom: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: '14px 22px', minWidth: 0 }}>
          <div style={{ display: 'flex', background: whiteAt(0.16), borderRadius: radius.pill, padding: space.xs, gap: space.xs }}>
            {['month', 'year'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                style={{
                  fontFamily: font.ui,
                  flex: 'none',
                  padding: '9px 22px',
                  borderRadius: radius.pill,
                  border: 'none',
                  fontSize: size.tab,
                  fontWeight: 600,
                  letterSpacing: 0.4,
                  cursor: 'pointer',
                  background: viewMode === mode ? color.cream : 'transparent',
                  color: viewMode === mode ? color.slate : homeTextColorMuted,
                  transition: 'background 0.15s ease, color 0.15s ease',
                }}
              >
                {mode === 'month' ? 'Monthly' : 'Annual'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: space.md }}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous" style={{ ...navBtnStyle, cursor: 'pointer' }}>
              ‹
            </button>
            <div style={{ fontFamily: font.ui, fontSize: size.journal, fontWeight: 600, color: textColor, minWidth: isYearView ? 190 : 150, flex: 'none', whiteSpace: 'nowrap', textAlign: 'center' }}>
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

        <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: '0 1 auto', justifyContent: 'flex-end' }}>
          <div style={{ position: 'relative', flex: '0 1 230px', minWidth: 150 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: color.cream,
                border: `1px solid ${slateAt(0.1)}`,
                borderRadius: radius.pill,
                padding: '11px 18px',
                width: '100%',
                maxWidth: 230,
                minWidth: 150,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: 13, height: 13, border: `1.6px solid ${slateAt(0.4)}`, borderRadius: radius.circle, position: 'relative', flex: 'none' }}>
                <div style={{ position: 'absolute', width: 6, height: 1.6, background: slateAt(0.4), transform: 'rotate(45deg)', bottom: -4, right: -4 }} />
              </div>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search entries"
                style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: font.ui, fontSize: size.label, color: color.slate, flex: 1, minWidth: 0 }}
              />
            </div>

            {showSearchResults && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  right: 0,
                  left: 'auto',
                  width: 'min(320px, 90vw)',
                  background: color.cream,
                  borderRadius: radius.panel,
                  boxShadow: shadow.menuDesktop,
                  padding: space.sm,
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
                        gap: space.md,
                        width: '100%',
                        textAlign: 'left',
                        background: 'none',
                        border: 'none',
                        padding: '10px 12px',
                        borderRadius: radius.control,
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ width: 12, height: 12, borderRadius: radius.circle, background: cfg?.color ?? slateAt(0.2), flex: 'none' }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: font.ui, fontSize: size.label, fontWeight: 600, color: color.espresso, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {entry.title || 'Untitled entry'}
                        </div>
                        <div style={{ fontFamily: font.ui, fontSize: size.caption, color: slateAt(0.5), marginTop: 2 }}>{dateLabel}</div>
                      </div>
                    </button>
                  )
                })}
                {noSearchResults && (
                  <div style={{ padding: '18px 12px', fontFamily: font.ui, fontSize: size.label, color: slateAt(0.5), textAlign: 'center' }}>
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
              background: color.cream,
              border: `1px solid ${slateAt(0.08)}`,
              borderRadius: radius.emptyState,
              padding: 'clamp(32px, 10vw, 64px) clamp(20px, 6vw, 40px)',
              textAlign: 'center',
              boxShadow: shadow.emptyState,
              boxSizing: 'border-box',
              animation: 'fadeUp 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', gap: space.sm, marginBottom: 22 }}>
              {MOODS.map((m) => (
                <div key={m.value} style={{ width: 12, height: 12, borderRadius: radius.circle, background: m.color }} />
              ))}
            </div>
            <div style={{ fontFamily: font.display, fontSize: size.heading, fontWeight: 500, color: color.espresso }}>
              Nothing here yet
            </div>
            <div style={{ fontFamily: font.ui, fontSize: size.body, color: slateAt(0.6), marginTop: 10, lineHeight: 1.6 }}>
              Tap the + button below whenever a feeling's worth writing down.
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={{ flex: 'none', display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: '10px 40px', marginBottom: space.md }}>
            {homeStats.map((st) => (
              <div key={st.label}>
                <div style={{ fontFamily: font.ui, fontSize: size.overline, fontWeight: 600, letterSpacing: 1.4, whiteSpace: 'nowrap', color: homeTextColorFaint }}>
                  {st.label}
                </div>
                <div style={{ fontFamily: font.ui, fontSize: size.stat, fontWeight: 600, color: textColor, marginTop: space.xs }}>
                  {st.value}
                </div>
              </div>
            ))}
          </div>

          {isYearView ? (
            <YearView
              monthGrids={monthGrids}
              textColor={textColor}
              onHeaderClick={(grid) => goToMonth(grid.year, grid.monthIndex)}
              onDayClick={(grid, cell) => goToMonth(grid.year, grid.monthIndex, cell.key)}
            />
          ) : (
            <MonthGrid
              grid={monthGrid}
              textColor={textColor}
              activeDayKey={activeDayKey}
              onDayClick={(cell) => setActiveDayKey((k) => (k === cell.key ? null : cell.key))}
            />
          )}

          <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 22, marginTop: space.md, flexWrap: 'wrap' }}>
            {MOODS.map((m) => (
              <div key={m.value} style={{ display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', fontFamily: font.ui, fontSize: size.legend, fontWeight: 500, color: homeTextColorMuted }}>
                <div style={{ width: 10, height: 10, borderRadius: radius.circle, background: m.color, boxShadow: shadow.moodRing, flex: 'none' }} />
                {m.label}
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', fontFamily: font.ui, fontSize: size.legend, fontWeight: 500, color: homeTextColorFaint }}>
              <div style={{ width: 10, height: 10, borderRadius: radius.circle, background: espressoAt(0.16), boxShadow: shadow.moodRingFaint, flex: 'none' }} />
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
            left: 40,
            right: 'auto',
            bottom: 64,
            width: 330,
            maxWidth: 'calc(100vw - 80px)',
            maxHeight: '60vh',
            overflowY: 'auto',
            background: color.cream,
            borderRadius: radius.card,
            padding: '20px 24px',
            boxShadow: shadow.dayCard,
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
                  borderTop: i > 0 ? `1px solid ${slateAt(0.1)}` : 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div style={{ width: 13, height: 13, borderRadius: radius.circle, background: cfg?.color ?? slateAt(0.2), flex: 'none' }} />
                  <div style={{ fontFamily: font.display, fontWeight: 500, fontSize: size.cardTitle, color: color.espresso }}>{entry.title || 'Untitled entry'}</div>
                </div>
                <div style={{ fontFamily: font.ui, fontSize: size.tab, color: slateAt(0.62), marginTop: 9, lineHeight: 1.55 }}>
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
            top: 40,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 15,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: color.espresso,
            color: color.cream,
            fontFamily: font.ui,
            fontSize: size.label,
            fontWeight: 500,
            padding: '12px 20px',
            borderRadius: radius.pill,
            boxShadow: shadow.toast,
            animation: 'fadeUp 0.3s ease',
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: radius.circle, background: toastMoodCfg?.color ?? color.amber, flexShrink: 0 }} />
          Feelings acknowledged!
        </div>
      )}

      {pendingSyncCount > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            bottom: 56,
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: space.sm,
            background: color.cream,
            border: `1px solid ${slateAt(0.1)}`,
            borderRadius: radius.pill,
            padding: '10px 16px',
            fontFamily: font.ui,
            fontSize: size.small,
            fontWeight: 500,
            color: slateAt(0.6),
            boxShadow: shadow.pill,
            animation: 'fadeUp 0.3s ease',
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              border: `2px solid ${slateAt(0.2)}`,
              borderTopColor: color.rust,
              borderRadius: radius.circle,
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
          right: 56,
          bottom: 56,
          zIndex: 10,
          width: 62,
          height: 62,
          borderRadius: radius.circle,
          background: color.cream,
          border: 'none',
          color: color.slate,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          padding: 0,
          boxShadow: shadow.plus,
          transition: 'transform 0.2s ease',
        }}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
