import { useState } from 'react'

// 13 month tiles (M-12 through M-0), oldest first, 6 per row (so 6 + 6 + 1).
// The outer grid is fr-based rather than fixed-pixel — like MonthGrid's own
// fill-the-screen layout — so exactly 6 columns × 3 rows always fill the
// available space, at any window size, instead of targeting one screen.
//
// Every card reserves a fixed 6-row × 7-col dot grid (42 cells) — the real
// worst case, since a 31-day month starting on a Saturday needs 6 rows —
// padded out with blank filler cells for shorter months. The dot grid is
// pinned to a 7:6 aspect-ratio box (matching its column:row count, so each
// cell comes out square) and sized with `min(100cqw, 100cqh * 7/6)` inside
// a container-query wrapper — that's what makes it grow to fill whichever
// axis is tighter (like object-fit: contain), instead of either collapsing
// to its content-min size (max-width/max-height alone don't make a
// non-replaced box grow) or overflowing the card on a 6-row month.
export default function YearView({ monthGrids, onDayClick, onHeaderClick, textColor, isMobile }) {
  const [hoveredKey, setHoveredKey] = useState(null)

  return (
    <div
      style={{
        flex: '1 0 0px',
        minHeight: 360, // three readable rows; shorter windows scroll
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : 'repeat(6, 1fr)',
        gridTemplateRows: isMobile ? 'repeat(5, 1fr)' : 'repeat(3, 1fr)',
        gap: isMobile ? 8 : 'clamp(6px, 1vw, 14px)',
      }}
    >
      {monthGrids.map((grid) => {
        const cardKey = `${grid.year}-${grid.monthIndex}`
        const hovered = hoveredKey === cardKey
        return (
          <button
            key={cardKey}
            type="button"
            onClick={() => onHeaderClick(grid)}
            onMouseEnter={() => setHoveredKey(cardKey)}
            onMouseLeave={() => setHoveredKey(null)}
            style={{
              width: '100%',
              height: '100%',
              minWidth: 0,
              minHeight: 0,
              background: hovered ? 'rgba(251,245,234,0.22)' : 'rgba(251,245,234,0.12)',
              border: '1px solid rgba(251,245,234,0.22)',
              borderRadius: 'clamp(8px, 1vw, 14px)',
              padding: isMobile ? 8 : 'clamp(6px, 1vw, 14px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'clamp(4px, 0.6vw, 10px)',
              boxSizing: 'border-box',
              overflow: 'hidden',
              cursor: 'pointer',
              textAlign: 'left',
              font: 'inherit',
              transition: 'background 0.15s ease',
            }}
          >
            <div style={{ flex: 'none', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 4 }}>
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: isMobile ? 10 : 'clamp(7px, 0.55vw, 9.5px)', fontWeight: 700, letterSpacing: 0.3, whiteSpace: 'nowrap', color: textColor }}>
                {grid.shortLabel.toUpperCase()}
              </span>
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: isMobile ? 9 : 'clamp(6.5px, 0.5vw, 8.5px)', fontWeight: 500, whiteSpace: 'nowrap', color: textColor + '80' }}>
                {grid.entryCount === 0 ? '—' : `${grid.entryCount} ${grid.entryCount === 1 ? 'entry' : 'entries'}`}
              </span>
            </div>
            <div style={{ flex: 1, minHeight: 0, containerType: 'size', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div
                style={{
                  width: 'min(100cqw, calc(100cqh * 7 / 6))',
                  aspectRatio: '7 / 6',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gridTemplateRows: 'repeat(6, 1fr)',
                  gap: 'clamp(1.5px, 0.3vw, 4px)',
                }}
              >
                {Array.from({ length: 42 }, (_, i) => grid.cells[i] ?? null).map((cell, i) => {
                  if (!cell) return <div key={i} />
                  const hasEntry = cell.dayEntries.length > 0
                  return (
                    <div
                      key={cell.key}
                      role="button"
                      tabIndex={hasEntry ? 0 : -1}
                      onClick={hasEntry ? (e) => { e.stopPropagation(); onDayClick(grid, cell) } : undefined}
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        background: hasEntry ? cell.moodCfg.color : 'rgba(44,38,32,0.16)',
                        boxShadow: cell.isToday
                          ? '0 0 0 clamp(1.5px, 0.15vw, 2.5px) rgba(169,80,58,0.4)'
                          : hasEntry
                            ? '0 0 0 0.5px rgba(251,245,234,0.9)'
                            : 'none',
                        cursor: hasEntry ? 'pointer' : 'default',
                      }}
                    />
                  )
                })}
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
