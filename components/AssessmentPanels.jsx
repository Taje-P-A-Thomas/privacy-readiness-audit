// Privacy assessment: the remediation plan, score history, statutory map and per-area scores.
import { Card, Empty, Chart } from '@pillar/core/ui';
import { F } from '@pillar/core/fmt';
import { CATS, CONTROLS, LABEL, pct } from '@/lib/controls';
import { useDateFormat } from '@pillar/core/date-format';

/** @typedef {import('@/lib/types').Action} Action */
/** @type {[import('@/lib/types').ActionStatus, string][]} */
export const STATUS = [
  ['open', 'Open'],
  ['in_progress', 'In progress'],
  ['done', 'Done'],
];

/** The tracked gaps, open ones first and then by due date, each with owner, due date and status. */
/**
 * @param {{ actions: Action[], today: string, onPatch: (id: number, body: Partial<Action>) => void,
 *   onDelete: (id: number) => void }} props
 */
export function RemediationPlan({ actions, today, onPatch, onDelete }) {
  return (
    <Card title="Remediation plan" sub="Changes save as you make them.">
      {actions.length ? (
        [...actions]
          .sort(
            (a, b) =>
              Number(a.status === 'done') - Number(b.status === 'done') ||
              String(a.due_date || '9').localeCompare(String(b.due_date || '9')),
          )
          .map((x) => (
            <div key={x.id} className="act">
              <div>
                <div className="t1">{CONTROLS[x.control_id].q}</div>
                <div className="t2">{x.note}</div>
              </div>
              <input
                aria-label="Owner"
                placeholder="Owner"
                defaultValue={x.owner}
                onBlur={(e) =>
                  e.target.value !== x.owner && onPatch(x.id, { owner: e.target.value })
                }
              />
              <input
                aria-label="Due date"
                type="date"
                className={x.status !== 'done' && x.due_date && x.due_date < today ? 'overdue' : ''}
                value={x.due_date || ''}
                onChange={(e) => onPatch(x.id, { due_date: e.target.value || null })}
              />
              <select
                aria-label="Status"
                value={x.status}
                onChange={(e) =>
                  onPatch(x.id, {
                    status: /** @type {import('@/lib/types').ActionStatus} */ (e.target.value),
                  })
                }
              >
                {STATUS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                className="btn sm ghost"
                aria-label="Remove item"
                onClick={() => onDelete(x.id)}
              >
                ✕
              </button>
            </div>
          ))
      ) : (
        <Empty title="No remediation items">
          Open Results &amp; gaps and press Track on a gap.
        </Empty>
      )}
    </Card>
  );
}

/** The score over time as a chart, and the last 12 saved points as a table. */
/** @param {{ snaps: import('@/lib/types').Snapshot[], eu: boolean }} props */
export function ScoreHistory({ snaps, eu }) {
  const df = useDateFormat();
  return (
    <Card
      title="Score history"
      sub="A point is saved whenever the score changes (rapid edits within 10 minutes are merged)."
    >
      {snaps.filter((s) => s.dpa != null).length >= 2 ? (
        <Chart
          kind="line"
          labels={snaps.map((s) => F.d(s.taken_at, df))}
          yMin={0}
          yMax={1}
          yFmt={(v) => Math.round(v * 100) + '%'}
          series={[
            {
              name: 'DPA 2020',
              color: 'var(--brand)',
              data: snaps.map((s) => s.dpa ?? 0),
              area: true,
            },
            ...(eu
              ? [{ name: 'GDPR', color: '#7c3aed', data: snaps.map((s) => s.gdpr ?? 0) }]
              : []),
          ]}
          refLines={[{ v: 0.85, label: 'Strong', color: '#16a34a' }]}
        />
      ) : (
        <Empty title="Not enough history yet">Change some answers and come back.</Empty>
      )}
      <div className="tbl-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>DPA 2020</th>
              <th>GDPR</th>
              <th>Answered</th>
            </tr>
          </thead>
          <tbody>
            {[...snaps]
              .reverse()
              .slice(0, 12)
              .map((s, i) => (
                <tr key={i}>
                  <td>{F.dt(s.taken_at, df)}</td>
                  <td>{pct(s.dpa)}</td>
                  <td>{eu ? pct(s.gdpr) : 'n/a'}</td>
                  <td>{s.answered}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** How each control lines up with the DPA 2020 and the GDPR, with the current answer. */
/** @param {{ answers: import('@/lib/types').Answers }} props */
export function StatutoryMap({ answers }) {
  return (
    <Card
      title="Statutory map"
      sub="How each control lines up with the DPA 2020 and the GDPR. Summaries are simplified for learning, not legal text."
    >
      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Control</th>
              <th>DPA 2020</th>
              <th>GDPR</th>
              <th>Your answer</th>
            </tr>
          </thead>
          <tbody>
            {CONTROLS.map((c) => (
              <tr key={c.id}>
                <td>{c.id + 1}</td>
                <td>{c.q}</td>
                <td>{c.dpa}</td>
                <td>{c.gdpr}</td>
                <td>
                  {answers[c.id] == null ? (
                    <span className="note">–</span>
                  ) : (
                    LABEL[String(answers[c.id])]
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** A bar per area of the DPA score. `scoreOf(area, 'dpa')` gives the area's score (0 to 1 or null). */
/** @param {{ scoreOf: (area: string, fw: 'dpa' | 'gdpr') => number | null }} props */
export function AreaScores({ scoreOf }) {
  return (
    <Card title="By area">
      {CATS.map((cat) => {
        const v = scoreOf(cat, 'dpa');
        return (
          <div key={cat} style={{ marginBottom: 8 }}>
            <div className="row" style={{ fontSize: 12.5 }}>
              <span>{cat}</span>
              <span className="sp" />
              <b>{pct(v)}</b>
            </div>
            <div className="bar">
              <i
                style={{
                  width: `${(v ?? 0) * 100}%`,
                  background:
                    v == null
                      ? undefined
                      : v >= 0.8
                        ? 'var(--ok)'
                        : v >= 0.5
                          ? 'var(--warn)'
                          : 'var(--bad)',
                }}
              />
            </div>
          </div>
        );
      })}
    </Card>
  );
}
