'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { PageHead, Card, Empty, Modal, Seg } from '@pillar/core/ui';
import { api, F } from '@pillar/core/fmt';
import { CONTROLS } from '@/lib/controls';
import { ScoreTag } from './Ring';
import { useDateFormat } from '@pillar/core/date-format';

/**
 * @param {{ assessments: import('@/lib/types').AssessmentRow[], orgs: import('@/lib/types').Org[],
 *   startNew: boolean }} props
 */
export default function AssessmentList({ assessments, orgs, startNew }) {
  const df = useDateFormat();
  const router = useRouter();
  const [open, setOpen] = useState(startNew && orgs.length > 0);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [form, setForm] = useState({
    org_id: orgs[0]?.id || '',
    title: `${new Date().getFullYear()} readiness review`,
    copy_from: '',
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const rows = useMemo(
    () =>
      assessments.filter(
        (a) =>
          (filter === 'all' || a.status === filter) &&
          (a.title + ' ' + a.org_name).toLowerCase().includes(q.toLowerCase()),
      ),
    [assessments, filter, q],
  );
  const copyable = assessments.filter((a) => String(a.org_id) === String(form.org_id));
  /** @param {import('react').FormEvent} e */
  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await api('/api/assessments', {
        body: { ...form, copy_from: form.copy_from || null },
      });
      router.push(`/assessments/${r.id}`);
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
      setBusy(false);
    }
  }
  return (
    <>
      <PageHead
        title="Assessments"
        sub="Each assessment scores one organisation against the DPA 2020 and, if it serves the EU, the GDPR."
      >
        <button
          className="btn"
          onClick={() => (orgs.length ? setOpen(true) : router.push('/organisations'))}
        >
          New assessment
        </button>
      </PageHead>
      <Card>
        <div className="row" style={{ marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
          <Seg
            value={filter}
            onChange={setFilter}
            options={[
              ['all', 'All'],
              ['in_progress', 'In progress'],
              ['complete', 'Complete'],
            ]}
          />
          <span className="sp" />
          <input
            placeholder="Search assessments"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ maxWidth: 260 }}
            aria-label="Search assessments"
          />
        </div>
        {rows.length ? (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Assessment</th>
                  <th>Organisation</th>
                  <th>DPA 2020</th>
                  <th>GDPR</th>
                  <th>Answered</th>
                  <th>Open items</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link href={`/assessments/${a.id}`}>
                        <b>{a.title}</b>
                      </Link>
                    </td>
                    <td>{a.org_name}</td>
                    <td>
                      <ScoreTag v={a.dpa_score} />
                    </td>
                    <td>
                      {a.serves_eu ? (
                        <ScoreTag v={a.gdpr_score} />
                      ) : (
                        <span className="note">n/a</span>
                      )}
                    </td>
                    <td>
                      <div className="bar" style={{ width: 90 }}>
                        <i style={{ width: `${(a.answered / CONTROLS.length) * 100}%` }} />
                      </div>
                      <span className="note">
                        {a.answered}/{CONTROLS.length}
                      </span>
                    </td>
                    <td>{a.open_actions}</td>
                    <td>
                      <span className={'tag ' + (a.status === 'complete' ? 'ok' : '')}>
                        {a.status === 'complete' ? 'Complete' : 'In progress'}
                      </span>
                    </td>
                    <td className="note">{F.d(a.updated_at, df)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title={assessments.length ? 'No matches' : 'No assessments yet'}>
            {orgs.length ? (
              'Start one with the New assessment button.'
            ) : (
              <>
                First <Link href="/organisations">add an organisation</Link>.
              </>
            )}
          </Empty>
        )}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New assessment">
        <form onSubmit={create} className="stack">
          <label className="f">Organisation</label>
          <select
            value={form.org_id}
            onChange={(e) => setForm({ ...form, org_id: e.target.value, copy_from: '' })}
            required
          >
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          <label className="f">Title</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            maxLength={120}
            required
          />
          <label className="f">Start from</label>
          <select
            value={form.copy_from}
            onChange={(e) => setForm({ ...form, copy_from: e.target.value })}
          >
            <option value="">A blank assessment</option>
            {copyable.map((a) => (
              <option key={a.id} value={a.id}>
                A copy of “{a.title}” ({a.answered} answers)
              </option>
            ))}
          </select>
          {err && <div className="err">{err}</div>}
          <div className="btns" style={{ marginTop: 8 }}>
            <button className="btn" disabled={busy}>
              {busy ? 'Creating…' : 'Create assessment'}
            </button>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
