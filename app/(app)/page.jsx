import Link from 'next/link';
import { PageHead, Card, Kpi, Empty } from '@pillar/core/ui';
import { requireUser } from '@pillar/core/auth';
import { Chart } from '@pillar/core/charts';
import { F } from '@pillar/core/fmt';
import { db } from '@/lib/db';
import { listAssessments, listActions } from '@/lib/data';
import { CONTROLS, band, pct } from '@/lib/controls';
import { Ring, ScoreTag, SvgChart } from '@/components/Ring';
import { When } from '@pillar/core/date-format';
export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const user = await requireUser(db);
  const [as, acts] = await Promise.all([listAssessments(user.id), listActions(user.id)]);
  if (!as.length)
    return (
      <>
        <PageHead title="Dashboard" sub="Your privacy readiness at a glance." />
        <Card>
          <Empty title="No assessments yet">
            Add an organisation, then start your first readiness assessment.{' '}
            <div style={{ marginTop: 12 }}>
              <Link className="btn" href="/organisations">
                Add an organisation
              </Link>
            </div>
          </Empty>
        </Card>
      </>
    );
  // Latest assessment per organisation.
  const latest = Object.values(
    as.reduce(
      (/** @type {Record<number, import('@/lib/types').AssessmentRow>} */ m, a) =>
        m[a.org_id] && new Date(m[a.org_id].updated_at) > new Date(a.updated_at)
          ? m
          : { ...m, [a.org_id]: a },
      {},
    ),
  );
  /** @param {'dpa_score' | 'gdpr_score'} k @returns {number | null} */
  const avg = (k) => {
    const v = /** @type {number[]} */ (latest.map((a) => a[k]).filter((x) => x != null));
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const today = new Date().toISOString().slice(0, 10);
  const open = acts.filter((x) => x.status !== 'done');
  const overdue = open.filter((x) => x.due_date && x.due_date < today);
  const done = acts.length - open.length;
  const chart = Chart.hbar({
    labels: latest.map((a) => a.org_name),
    stacks: [
      { name: 'DPA 2020', color: 'var(--brand)', data: latest.map((a) => a.dpa_score ?? 0) },
    ],
    xFmt: (v) => pct(v),
    valFmt: (i) =>
      `${pct(latest[i].dpa_score)} DPA · ${latest[i].serves_eu ? pct(latest[i].gdpr_score) + ' GDPR' : 'GDPR n/a'}`,
    legend: false,
    pl: 170,
  });
  return (
    <>
      <PageHead
        title={`Welcome${user.is_demo ? '' : ', ' + user.name.split(' ')[0]}`}
        sub="Your privacy readiness at a glance."
      >
        <Link className="btn" href="/assessments?new=1">
          New assessment
        </Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Kpi
          label="Average DPA 2020 score"
          value={pct(avg('dpa_score'))}
          note={band(avg('dpa_score'))}
          tone={
            Number(avg('dpa_score')) >= 0.8
              ? 'ok'
              : Number(avg('dpa_score')) >= 0.5
                ? 'warn'
                : 'bad'
          }
        />
        <Kpi
          label="Average GDPR score"
          value={pct(avg('gdpr_score'))}
          note="Organisations that serve the EU"
        />
        <Kpi
          label="Open remediation items"
          value={open.length}
          note={`${overdue.length} overdue`}
          tone={overdue.length ? 'bad' : ''}
        />
        <Kpi
          label="Items completed"
          value={done}
          note={
            acts.length ? `${Math.round((done / acts.length) * 100)}% of all items` : 'None yet'
          }
          tone="ok"
        />
      </div>
      <div className="grid g2">
        <Card title="Readiness by organisation" sub="Latest assessment for each organisation.">
          <SvgChart html={chart} />
        </Card>
        <Card
          title="Due next"
          right={
            <Link href="/remediation" className="btn sm ghost">
              All items
            </Link>
          }
        >
          {open.length ? (
            open.slice(0, 6).map((x) => (
              <div key={x.id} className="list-row">
                <div>
                  <b>{CONTROLS[x.control_id]?.q}</b>
                  <div className="note">
                    {x.org_name} · {x.owner || 'No owner yet'}
                  </div>
                </div>
                <span className="sp" />
                <span className={x.due_date && x.due_date < today ? 'overdue' : 'note'}>
                  {x.due_date ? <When value={x.due_date} /> : 'No date'}
                </span>
              </div>
            ))
          ) : (
            <Empty title="Nothing open">Every remediation item is done.</Empty>
          )}
        </Card>
      </div>
      <Card title="Recent assessments" style={{ marginTop: 16 }}>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Organisation</th>
                <th>DPA 2020</th>
                <th>GDPR</th>
                <th>Answered</th>
                <th>Status</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {as.slice(0, 8).map((a) => (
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
                    {a.answered}/{CONTROLS.length}
                  </td>
                  <td>
                    <span className={'tag ' + (a.status === 'complete' ? 'ok' : '')}>
                      {a.status === 'complete' ? 'Complete' : 'In progress'}
                    </span>
                  </td>
                  <td className="note">
                    <When value={a.updated_at} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
