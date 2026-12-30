import { color, slateAt, font, radius, shadow, size, space } from '../lib/theme'

// Gates the app until Google Drive is connected — the HTML prototype has no
// equivalent screen since it only ever used fake in-memory data.
export default function ConnectGate({ status, error, onConnect }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: color.sand,
        display: 'flex',
        overflowY: 'auto',
        fontFamily: font.ui,
      }}
    >
      <div
        style={{
          // Centres the card, and still lets it scroll on very short screens.
          margin: 'auto',
          background: color.cream,
          borderRadius: radius.modal,
          padding: 'clamp(28px, 8vw, 48px) clamp(24px, 8vw, 56px)',
          boxShadow: shadow.connect,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          width: 'min(420px, 90vw)',
          textAlign: 'center',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ fontFamily: font.display, fontSize: size.appName, fontWeight: 500, color: color.espresso }}>
          Feelings
        </div>
        <div style={{ fontSize: size.body, color: slateAt(0.65), lineHeight: 1.6 }}>
          Your entries live in your own Google Drive — nowhere else. Connect once to get started.
        </div>
        {error && <div style={{ color: color.danger, fontSize: size.label }}>{error}</div>}
        <button
          type="button"
          onClick={onConnect}
          disabled={status === 'connecting'}
          style={{
            marginTop: space.md,
            background: color.slate,
            color: color.cream,
            border: 'none',
            borderRadius: radius.pill,
            padding: '13px 28px',
            fontSize: size.body,
            fontWeight: 700,
            cursor: 'pointer',
            opacity: status === 'connecting' ? 0.6 : 1,
          }}
        >
          {status === 'connecting' ? 'Connecting…' : 'Connect Google Drive'}
        </button>
      </div>
    </div>
  )
}
