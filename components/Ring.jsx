// Circular score gauge, safe for server and client.
/**
 * @param {{ v: number | null | undefined, label: import('react').ReactNode, on?: boolean, size?: number }} props
 */
export function Ring({ v, label, on = true, size = 120 }) {
  const r = 46,
    cc = 2 * Math.PI * r,
    pc = v == null ? 0 : v;
  const col =
    v == null ? '#cbd2de' : v >= 0.8 ? 'var(--ok)' : v >= 0.5 ? 'var(--warn)' : 'var(--bad)';
  return (
    <div style={on ? undefined : { opacity: 0.45 }}>
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        role="img"
        aria-label={`${label}: ${v == null ? 'not scored' : Math.round(v * 100) + '%'}`}
      >
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--line-2)" strokeWidth="11" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={col}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={`${cc * pc} ${cc}`}
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dasharray .5s' }}
        />
        <text
          x="60"
          y="67"
          textAnchor="middle"
          style={{ fontSize: 24, fontWeight: 700, fill: 'var(--ink)' }}
        >
          {v == null ? '–' : Math.round(v * 100) + '%'}
        </text>
      </svg>
      {label && (
        <>
          <br />
          {label}
        </>
      )}
    </div>
  );
}
/** @param {{ v: number | null | undefined }} props */
export function ScoreTag({ v }) {
  const t = v == null ? '' : v >= 0.8 ? 'ok' : v >= 0.5 ? 'warn' : 'bad';
  return <span className={'tag ' + t}>{v == null ? '–' : Math.round(v * 100) + '%'}</span>;
}
/** An SVG chart drawn on the server by Chart.* from @pillar/core/charts. @param {{ html: string }} props */
export function SvgChart({ html }) {
  return <div className="chart" dangerouslySetInnerHTML={{ __html: html }} />;
}
