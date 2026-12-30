import { whiteAt, font, radius, shadow, size, space, onGradient, calendarGap } from '../../lib/theme'

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MAX_TITLES = 3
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
export default function MonthGrid({ grid, activeDayKey, onDayClick, textColor }) {
  const faint = textColor + onGradient.desktop.faint
  const weeks = Math.ceil(grid.cells.length / 7)
  const gridMinHeight = weeks * MIN_ROW + (weeks - 1) * calendarGap.desktop

  return (
    <div style={{ flex: '1 0 auto', display: 'flex', flexDirection: 'column', gap: space.sm }}>
      <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: calendarGap.desktop }}>
        {WEEKDAYS.map((wd) => (
          <div key={wd} style={{ fontFamily: font.ui, fontSize: size.overline, fontWeight: 600, letterSpacing: 1.6, color: faint, paddingLeft: 4, textAlign: 'left' }}>
            {wd}
          </div>
        ))}
      </div>

      <div style={{ flex: '1 0 0px', minHeight: gridMinHeight, display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gridAutoRows: 'minmax(0,1fr)', gap: calendarGap.desktop }}>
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
                alignItems: 'stretch',
                justifyContent: 'flex-start',
                gap: 6,
                padding: '11px 13px',
                borderRadius: radius.tile,
                background: isActive
                  ? textColor + onGradient.day.selected
                  : hasEntry
                    ? textColor + onGradient.day.entry
                    : textColor + onGradient.day.empty,
                border: cell.isToday
                  ? `1.5px solid ${whiteAt(0.7)}`
                  : hasEntry
                    ? `1px solid ${textColor}${onGradient.day.entryLine}`
                    : `1px solid ${textColor}${onGradient.day.emptyLine}`,
                cursor: hasEntry ? 'pointer' : 'default',
                opacity: hasEntry ? 1 : 0.75,
                overflow: 'hidden',
                boxSizing: 'border-box',
                textAlign: 'left',
                font: 'inherit',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
                <span style={{ fontFamily: font.ui, fontSize: size.label, color: cell.isToday ? textColor : textColor + onGradient.desktop.dayNumber, fontWeight: cell.isToday ? 700 : 500 }}>
                  {cell.day}
                </span>
                {hasEntry && (
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: radius.circle,
                      background: cell.moodCfg.color,
                      boxShadow: shadow.moodRing,
                      flex: 'none',
                    }}
                  />
                )}
              </div>
              {hasEntry && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minHeight: 0, overflow: 'hidden' }}>
                  {cell.dayEntries.slice(0, MAX_TITLES).map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        flex: 'none', // clip later titles, never squash the first
                        fontFamily: font.ui,
                        fontSize: size.legend,
                        lineHeight: 1.35,
                        fontWeight: 500,
                        color: textColor + onGradient.desktop.strong,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {entry.title || 'Untitled entry'}
                    </div>
                  ))}
                  {cell.dayEntries.length > MAX_TITLES && (
                    <div style={{ flex: 'none', fontFamily: font.ui, fontSize: size.caption, lineHeight: 1.35, fontWeight: 600, color: faint }}>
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
