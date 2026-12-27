'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { PageHead, Card, Kpi, Seg, Empty } from '@pillar/core/ui';
import { api, toCSV, download, F } from '@pillar/core/fmt';
import { CONTROLS } from '@/lib/controls';
import { useDateFormat } from '@pillar/core/date-format';

/** @type {[import('@/lib/types').ActionStatus, string][]} */
const STATUS = [
  ['open', 'Open'],
  ['in_progress', 'In progress'],
  ['done', 'Done'],
];

/** @typedef {import('@/lib/types').ActionRow} ActionRow */
/** @param {{ initial: ActionRow[] }} props */
export default function Remediation({ initial }) {
  const df = useDateFormat();
  const [items, setItems] = useState(initial);
  const [f, setF] = useState('active');
  const [org, setOrg] = useState('');
  const [err, setErr] = useState('');
  const today = new Date().toISOString().slice(0, 10);
  const orgs = [...new Set(items.map((x) => x.org_name))].sort();
  const isLate = (/** @type {ActionRow} */ x) =>
    x.status !== 'done' && x.due_date && x.due_date < today;
  const rows = useMemo(
    () =>
      items.filter(
        (x) =>
          (!org || x.org_name === org) &&
          (f === 'all' ||
            (f === 'active'
              ? x.status !== 'done'
              : f === 'late'
                ? isLate(x)
                : x.status === 'done')),
      ),
    [items, f, org],
  );
  /** @param {number} id @param {Partial<ActionRow>} body */
  async function patch(id, body) {
    const before = items;
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...body } : x)));
    try {
      await api(`/api/actions/${id}`, { method: 'PATCH', body });
    } catch (e) {
      setItems(before);
      setErr(/** @type {Error} */ (e).message);
    }
  }
  const cnt = (/** @type {(x: ActionRow) => unknown} */ p) => items.filter(p).length;
  const csv = () =>
    download(
      'remediation-plan.csv',
      toCSV(
        /** @type {unknown[][]} */ ([
          ['Organisation', 'Assessment', 'Control', 'Action', 'Owner', 'Due', 'Status'],
        ]).concat(
          rows.map((x) => [
            x.org_name,
            x.assessment_title,
            CONTROLS[x.control_id].q,
            x.note,
            x.owner,
            x.due_date,
            /** @type {[string, string]} */ (STATUS.find((s) => s[0] === x.status))[1],
          ]),
        ),
      ),
      'text/csv',
    );
  return (
    <>
      <PageHead title="Remediation" sub="Every tracked gap across all your assessments.">
        <button className="btn ghost" onClick={csv}>
          Export CSV
        </button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Kpi label="Open" value={cnt((x) => x.status === 'open')} />
        <Kpi label="In progress" value={cnt((x) => x.status === 'in_progress')} tone="warn" />
        <Kpi label="Overdue" value={cnt(isLate)} tone={cnt(isLate) ? 'bad' : ''} />
        <Kpi label="Done" value={cnt((x) => x.status === 'done')} tone="ok" />
      </div>
      {err && (
        <div className="err" style={{ marginBottom: 12 }}>
          {err}
        </div>
      )}
      <Card>
        <div className="row" style={{ marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
          <Seg
            value={f}
            onChange={setF}
            options={[
              ['active', 'Not done'],
              ['late', 'Overdue'],
              ['done', 'Done'],
              ['all', 'All'],
            ]}
          />
          <span className="sp" />
          <select
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            style={{ maxWidth: 240 }}
            aria-label="Organisation"
          >
            <option value="">All organisations</option>
            {orgs.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        {rows.length ? (
          rows.map((x) => (
            <div key={x.id} className="act">
              <div>
                <div className="t1">{CONTROLS[x.control_id].q}</div>
                <div className="t2">
                  {x.org_name} ·{' '}
                  <Link href={`/assessments/${x.assessment_id}`}>{x.assessment_title}</Link>
                </div>
              </div>
              <input
                aria-label="Owner"
                placeholder="Owner"
                defaultValue={x.owner}
                onBlur={(e) => e.target.value !== x.owner && patch(x.id, { owner: e.target.value })}
              />
              <input
                aria-label="Due date"
                type="date"
                className={isLate(x) ? 'overdue' : ''}
                value={x.due_date || ''}
                onChange={(e) => patch(x.id, { due_date: e.target.value || null })}
              />
              <select
                aria-label="Status"
                value={x.status}
                onChange={(e) =>
                  patch(x.id, {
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
              <span className={isLate(x) ? 'overdue' : 'note'} style={{ fontSize: 12 }}>
                {isLate(x) ? 'Overdue' : x.due_date ? F.d(x.due_date, df) : ''}
              </span>
            </div>
          ))
        ) : (
          <Empty title="Nothing here">
            {items.length
              ? 'No items match this filter.'
              : 'Track gaps from an assessment’s Results tab to build your plan.'}
          </Empty>
        )}
      </Card>
    </>
  );
}
