// A small "stat" or "kpi" block used on the context slide.
export default function StatBlock({ value, label, sub, accent = 'teal' }) {
  const colors = {
    teal: 'var(--color-accent)',
    orange: 'var(--color-accent-2)',
    blue: 'var(--color-accent-3)',
  }
  return (
    <div
      style={{
        padding: '20px 22px',
        background: 'rgba(255,255,255,0.025)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0, left: 0, height: 2, width: '100%',
          background: `linear-gradient(90deg, ${colors[accent]} 0%, transparent 100%)`,
          opacity: 0.7,
        }}
      />
      <div
        style={{
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          color: colors[accent],
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>{label}</div>
      {sub && <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>{sub}</div>}
    </div>
  )
}
