import { MOODS } from '../lib/moods'
import useIsMobile from '../hooks/useIsMobile'
import { color, slateAt, font, overlay, radius, shadow, size, space } from '../lib/theme'

// Ported from the HTML prototype's check-in modal.
export default function CheckinModal({ name, selectedMood, onSelectMood, onConfirm, onClose }) {
  const hasSelectedMood = selectedMood != null
  const isMobile = useIsMobile()

  return (
    <div
      onClick={isMobile ? onClose : undefined}
      style={{
        position: 'absolute',
        inset: 0,
        background: overlay.modal,
        ...(isMobile ? { WebkitBackdropFilter: 'blur(3px)', backdropFilter: 'blur(3px)', padding: 20, boxSizing: 'border-box' } : {}),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 20,
        animation: 'fadeUp 0.25s ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: isMobile ? '100%' : 440,
          maxWidth: isMobile ? 400 : 'calc(100vw - 32px)',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          background: color.cream,
          borderRadius: radius.modal,
          padding: isMobile ? '14px 20px 32px' : '16px clamp(20px, 6vw, 36px) clamp(24px, 6vw, 36px)',
          boxShadow: shadow.modal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isMobile ? 20 : 22,
        }}
      >
        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: size.cardTitle,
              color: isMobile ? color.slateSoft : slateAt(0.5),
              cursor: 'pointer',
              padding: isMobile ? 0 : space.sm,
              ...(isMobile ? { width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' } : {}),
            }}
          >
            ✕
          </button>
        </div>
        <div
          style={{
            fontFamily: font.ui,
            fontSize: size.small,
            letterSpacing: 2,
            color: isMobile ? color.slateSoft : slateAt(0.5),
            marginTop: isMobile ? -14 : -16,
            textAlign: 'center',
          }}
        >
          {name ? `${name}, how are you feeling?` : 'How are you feeling?'}
        </div>

        <div style={{ display: 'flex', gap: 'clamp(6px, 2.5vw, 14px)', padding: isMobile ? '22px 0' : '20px 0', maxWidth: '100%' }}>
          {MOODS.map((m) => {
            const selected = selectedMood === m.value
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => onSelectMood(m.value)}
                style={{
                  width: isMobile ? 56 : 'clamp(40px, 12.5vw, 56px)',
                  height: isMobile ? 56 : 'clamp(40px, 12.5vw, 56px)',
                  borderRadius: radius.circle,
                  border: selected ? `2px solid ${m.color}` : `2px solid ${slateAt(0.25)}`,
                  background: selected ? m.color : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  opacity: selected ? 1 : 0.85,
                  transform: selected ? 'scale(1.3)' : 'scale(1)',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box',
                }}
              >
                <svg width="30" height="30" viewBox="0 0 64 64">
                  <path
                    d={m.iconPath}
                    fill="none"
                    stroke={selected ? color.cream : isMobile ? slateAt(0.45) : slateAt(0.4)}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={onConfirm}
          aria-label="Continue"
          disabled={!hasSelectedMood}
          style={{
            marginTop: space.xs,
            background: 'none',
            border: 'none',
            color: isMobile ? color.slateSoft : slateAt(0.5),
            fontSize: size.large,
            ...(isMobile ? { width: 48, height: 40, padding: 0 } : {}),
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: hasSelectedMood ? 1 : 0.4,
            pointerEvents: hasSelectedMood ? 'auto' : 'none',
            transition: 'transform 0.2s ease, opacity 0.2s ease',
          }}
        >
          →
        </button>
      </div>
    </div>
  )
}
