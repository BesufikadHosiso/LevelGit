// Reference parts for the Wrapped artwork (1080x1920). Rendered and checked.
const FACES = {
  orange: ['#FFE9DF', '#F7F2EA', '#E9A183'],
  cream: ['#FF8A5B', '#D4551F', '#93300F'],
  dusk: ['#FFA27A', '#FF6B42', '#A63A17'],
  dark: ['#FFA27A', '#FF6B42', '#A63A17'],
} // [top, front, side]

export function Stairs({ steps = 4, tone, style }) {
  const [top, front, side] = FACES[tone] || FACES.orange
  const W = 190, H = 130, DX = 110, DY = -70, BASE = 620
  const count = Math.max(1, Math.min(4, steps))
  return (
    <svg viewBox="0 0 880 640" aria-hidden="true" style={{ position: 'absolute', ...style }}>
      {Array.from({ length: count }, (_, i) => {
        const x = i * W, y = BASE - (i + 1) * H, r = x + W
        return (
          <g key={i}>
            <path d={`M${r} ${y}l${DX} ${DY}V${BASE + DY}L${r} ${BASE}Z`} fill={side} />
            <path d={`M${x} ${y}H${r}V${BASE}H${x}Z`} fill={front} stroke={side} strokeWidth="2" />
            <path d={`M${x} ${y}l${DX} ${DY}H${r + DX}L${r} ${y}Z`} fill={top} />
          </g>
        )
      })}
    </svg>
  )
}

// Logo and address on every image. Uses the text color of the story.
export function Signature({ color }) {
  return (
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 72, display: 'flex', alignItems: 'center', gap: 16, color, fontSize: 32, fontWeight: 600 }}>
      <svg width="56" height="56" viewBox="442 140 396 396" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M475 397L540 360V313L605 276V228L673 263V433H805V499H556L475 452ZM497 405L541 379L604 414L557 441ZM561 319L608 292L669 327L623 355Z" />
        <path fill="none" stroke="currentColor" strokeWidth="16" d="M612 250V229L696 181L798 241V357M694 230V418M694 332L734 309V272M734 278L798 241" />
        <circle cx="694" cy="230" r="17" fill="currentColor" /><circle cx="734" cy="272" r="16" fill="currentColor" />
      </svg>
      <span>LevelGit</span>
      <span style={{ marginLeft: 'auto', fontWeight: 500 }}>levelgit.vercel.app</span>
    </div>
  )
}

// One baseline, true proportions: 1 commit is one fifth of 5 commits.
export function SkillBars({ skills }) {
  const items = (skills || []).slice(0, 3)
  if (items.length === 0) return null
  const max = Math.max(1, ...items.map((s) => Number(s.commitCount) || 0))
  return (
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 210, display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: 20, alignItems: 'end' }}>
      {items.map((s, i) => {
        const count = Math.max(0, Number(s.commitCount) || 0)
        return (
          <div key={s.name || i}>
            <div style={{ fontSize: 40, fontWeight: 600, marginBottom: 20, fontVariantNumeric: 'tabular-nums', fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif' }}>{count} {count === 1 ? 'commit' : 'commits'}</div>
            <div style={{ height: (count / max) * 640, background: i === 0 ? '#FF6B42' : '#F7F2EA', opacity: i === 0 ? 1 : 0.7 - i * 0.2 }} />
            <div style={{ marginTop: 24, fontSize: 40, fontWeight: 600, minHeight: 96, overflowWrap: 'anywhere' }}>{s.name}</div>
          </div>
        )
      })}
    </div>
  )
}

// The label sits under the best bar, and stays inside the image.
export function DayChart({ days, bestKey, bestLabel }) {
  const items = days || []
  const max = Math.max(1, ...items.map((d) => Number(d.value) || 0))
  const index = items.findIndex((d) => d.dateKey === bestKey)
  const center = items.length > 0 ? ((index + 0.5) / items.length) * 100 : 50
  return (
    <div style={{ position: 'absolute', left: 84, right: 84, top: 760 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: items.length > 7 ? 8 : 20, height: 640 }}>
        {items.map((d) => (
          <div key={d.dateKey} style={{ flex: 1, height: (Number(d.value) || 0) > 0 ? Math.max(24, ((Number(d.value) || 0) / max) * 640) : 10, borderRadius: 8, background: d.dateKey === bestKey ? '#FF6B42' : 'rgba(246,245,241,0.34)' }} />
        ))}
      </div>
      {index >= 0 && bestLabel && (
        <div style={{ position: 'relative', height: 60, marginTop: 24 }}>
          <span style={{ position: 'absolute', left: `${center}%`, transform: `translateX(-${center}%)`, whiteSpace: 'nowrap', fontSize: 36, fontWeight: 600, color: '#FF8A5B', fontVariantNumeric: 'tabular-nums', fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif' }}>{bestLabel}</span>
        </div>
      )}
    </div>
  )
}
