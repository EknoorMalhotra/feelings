const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MAX_TITLES = 3
const GAP = 9
const MIN_ROW = 72 // the day number plus one full title

// Full month calendar for the home screen. Ported from Feelings_4Sep_UI.html:
// each cell carries its own translucent tint straight over the time-of-day
// gradient (no cream card wrapper), and only days with an entry are
// clickable — there's no "add an entry for this day" path here, that's
// what the FAB is for.
//
// A day with several entries lists each title on its own single-line,
// truncated (not wrapped) row, up to MAX_TITLES, with a "+N more" line
// beyond that — keeps every cell the same fixed height regardless of how
// many entries a day has, which is what lets the month grid fill the
// screen. Below MIN_ROW per week the page scrolls instead of squashing.
export default function MonthGrid({ grid, activeDayKey, onDayClick, textColor, isMobile }) {
  const faint = textColor + '80'
  const weeks = Math.ceil(grid.cells.length / 7)
  const gridMinHeight = weeks * MIN_ROW + (weeks - 1) * GAP

  return (
    <div style={{ flex: '1 0 auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: isMobile ? 5 : 9 }}>
        {WEEKDAYS.map((wd) => (
          <div key={wd} style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: isMobile ? 0.6 : 1.6, color: faint, paddingLeft: isMobile ? 0 : 4, textAlign: isMobile ? 'center' : 'left' }}>
            {isMobile ? wd[0] : wd}
          </div>
        ))}
      </div>

      <div style={{ flex: '1 0 0px', minHeight: gridMinHeight, display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gridAutoRows: 'minmax(0,1fr)', gap: isMobile ? 5 : GAP }}>
        {grid.cells.map((cell, i) => {
          if (!cell) return <div key={i} />
          const hasEntry = cell.dayEntries.length > 0
          const isActive = activeDayKey === cell.key
          return (
            <button
              key={cell.key}
              type="button"
              onClick={hasEntry ? () => onDayClick(cell) : undefined}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMobile ? 'center' : 'stretch',
                justifyContent: isMobile ? 'center' : 'flex-start',
                gap: isMobile ? 4 : 6,
                padding: isMobile ? '4px 2px' : '11px 13px',
                borderRadius: isMobile ? 10 : 14,
                background: isActive
                  ? textColor + '3D'
                  : hasEntry
                    ? textColor + '29'
                    : textColor + '0F',
                border: cell.isToday
                  ? '1.5px solid rgba(255,255,255,0.7)'
                  : hasEntry
                    ? `1px solid ${textColor}47`
                    : `1px solid ${textColor}24`,
                cursor: hasEntry ? 'pointer' : 'default',
                opacity: hasEntry ? 1 : 0.75,
                overflow: 'hidden',
                boxSizing: 'border-box',
                textAlign: 'left',
                font: 'inherit',
              }}
            >
              <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', justifyContent: 'space-between', gap: isMobile ? 4 : 8 }}>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: cell.isToday ? textColor : textColor + 'BF', fontWeight: cell.isToday ? 700 : 500 }}>
                  {cell.day}
                </span>
                {hasEntry && (
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: '50%',
                      background: cell.moodCfg.color,
                      boxShadow: '0 0 0 1.5px rgba(251,245,234,0.9)',
                      flex: 'none',
                    }}
                  />
                )}
              </div>
              {hasEntry && !isMobile && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minHeight: 0, overflow: 'hidden' }}>
                  {cell.dayEntries.slice(0, MAX_TITLES).map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        flex: 'none', // clip later titles, never squash the first
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 11.5,
                        lineHeight: 1.35,
                        fontWeight: 500,
                        color: textColor + 'D1',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {entry.title || 'Untitled entry'}
                    </div>
                  ))}
                  {cell.dayEntries.length > MAX_TITLES && (
                    <div style={{ flex: 'none', fontFamily: "'Inter', sans-serif", fontSize: 11, lineHeight: 1.35, fontWeight: 600, color: textColor + '80' }}>
                      +{cell.dayEntries.length - MAX_TITLES} more
                    </div>
                  )}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
