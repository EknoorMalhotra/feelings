import useIsMobile, { useIsShort } from '../hooks/useIsMobile'

const NOISE_OVERLAY =
  "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48ZmlsdGVyIGlkPSJuIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iMC44NSIgbnVtT2N0YXZlcz0iMiIgc3RpdGNoVGlsZXM9InN0aXRjaCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNuKSIvPjwvc3ZnPg==')"

// Ported from the HTML prototype's intro screen. The time-of-day preview
// buttons were intentionally dropped (design-time aid, not a real feature).
export default function Intro({ greeting, name, textColor, background, quote, onSkip }) {
  const isMobile = useIsMobile()
  if (isMobile) return <MobileIntro greeting={greeting} name={name} textColor={textColor} background={background} quote={quote} onSkip={onSkip} />
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background,
        overflow: 'hidden',
        animation: 'fadeUp 0.6s ease',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.16,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
          backgroundImage: NOISE_OVERLAY,
        }}
      />

      {/* Equal shares above and below keep the quote centred when there's
          room; when there isn't, it moves down and scrolls rather than
          overlapping the greeting. */}
      <div style={{ position: 'absolute', inset: 0, overflowY: 'auto', zIndex: 1 }}>
      <div
        style={{
          minHeight: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          padding: 'clamp(32px, 8vw, 64px) 0 56px',
          boxSizing: 'border-box',
        }}
      >
      <div style={{ flex: '1 0 0px', maxWidth: 760, margin: '0 clamp(24px, 8vw, 64px) 0 clamp(24px, 8vw, 80px)' }}>
        <div
          style={{
            fontFamily: "'Bodoni Moda', serif",
            fontWeight: 400,
            fontSize: 'clamp(40px, 11vw, 88px)',
            lineHeight: 1.02,
            color: textColor,
            overflowWrap: 'break-word',
          }}
        >
          {name ? `${greeting},` : greeting}
          {name && <br />}
          {name}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            maxWidth: 460,
            padding: '0 40px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 300,
              fontSize: 17,
              color: textColor,
              opacity: 0.9,
              textAlign: 'center',
              lineHeight: 1.6,
            }}
          >
            {quote.text}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: 13,
              color: textColor,
              opacity: 0.6,
              textAlign: 'center',
              letterSpacing: 0.2,
            }}
          >
            — {quote.source}
          </div>
        </div>
      </div>

      <div style={{ flex: '1 0 0px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
        <button
          type="button"
          onClick={onSkip}
          aria-label="Check in"
          style={{
            background: 'none',
            border: 'none',
            color: textColor,
            fontSize: 26,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s ease, opacity 0.2s ease',
            opacity: 0.85,
          }}
        >
          →
        </button>
      </div>
      </div>
      </div>
    </div>
  )
}

// Phone layout from the "Journal App — Mobile" design: greeting pinned top,
// quote centred in the remaining space, and a glass circle button at the
// bottom. (The design's Morning/Noon/Evening preview tabs stay dropped.)
function MobileIntro({ greeting, name, textColor, background, quote, onSkip }) {
  const isShort = useIsShort()
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background,
        overflow: 'hidden',
        animation: 'fadeUp 0.6s ease',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay', pointerEvents: 'none', backgroundImage: NOISE_OVERLAY }} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          padding: isShort
            ? 'calc(env(safe-area-inset-top, 0px) + 20px) calc(env(safe-area-inset-right, 0px) + 28px) calc(env(safe-area-inset-bottom, 0px) + 16px) calc(env(safe-area-inset-left, 0px) + 28px)'
            : 'calc(env(safe-area-inset-top, 0px) + 28px) 28px calc(env(safe-area-inset-bottom, 0px) + 32px)',
          boxSizing: 'border-box',
        }}
      >
      <div style={{ flex: 'none', marginTop: isShort ? 0 : 64 }}>
        <div style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 400, fontSize: isShort ? 44 : 'clamp(44px, 13vw, 60px)', lineHeight: 1.04, color: textColor }}>
          {name ? `${greeting},` : greeting}
          {name && <br />}
          {name}
        </div>
      </div>

      <div style={{ flex: '1 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isShort ? 4 : 12, maxWidth: isShort ? 520 : 300 }}>
          <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: 16, color: textColor, opacity: 0.92, textAlign: 'center', lineHeight: 1.65 }}>{quote.text}</div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: 13, color: textColor, opacity: 0.6, textAlign: 'center', letterSpacing: 0.2 }}>— {quote.source}</div>
        </div>
      </div>

      <div style={{ flex: 'none', display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={onSkip}
          aria-label="Check in"
          style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.35)', color: textColor, fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          →
        </button>
      </div>
      </div>
    </div>
  )
}
