'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { PageHead, Card, Tabs, Seg, Empty, Modal, useAutosave, SaveState } from '@pillar/core/ui';
import { api, toCSV, download, F } from '@pillar/core/fmt';
import { CATS, CONTROLS, LABEL, score, answered, gaps, band, tone, pct } from '@/lib/controls';
import { Ring } from './Ring';
import {
  STATUS,
  RemediationPlan,
  ScoreHistory,
  StatutoryMap,
  AreaScores,
} from './AssessmentPanels';
import { useDateFormat } from '@pillar/core/date-format';

/** @typedef {import('@/lib/types').Action} Action */
/** @param {{ initial: import('@/lib/types').Assessment }} props */
export default function AssessmentEditor({ initial }) {
  const df = useDateFormat();
  const router = useRouter();
  const eu = initial.serves_eu;
  const [tab, setTab] = useState('assess');
  const [answers, setAnswers] = useState(
    /** @type {import('@/lib/types').Answers} */ (initial.answers || {}),
  );
  const [notes, setNotes] = useState(/** @type {Record<number, string>} */ (initial.notes || {}));
  const [title, setTitle] = useState(initial.title);
  const [status, setStatus] = useState(initial.status);
  const [snaps, setSnaps] = useState(initial.snapshots);
  const [actions, setActions] = useState(initial.actions);
  const [openNote, setOpenNote] = useState(/** @type {Record<number, boolean>} */ ({}));
  const [view, setView] = useState('all');
  const [track, setTrack] = useState(
    /** @type {import('@/lib/types').ActionDraft | null} */ (null),
  );
  const [confirmDel, setConfirmDel] = useState(false);
  const [err, setErr] = useState('');

  // Answer buttons save straight away; typing (notes, title) waits for a pause. Anything still waiting
  // is sent when the page is left or closed.
  const quick = useRef(false);
  const save = useAutosave(
    { answers, notes, title },
    async (body) => {
      const r = await api(`/api/assessments/${initial.id}`, { method: 'PATCH', body });
      setSnaps(r.snapshots);
    },
    [],
    { quick },
  );
  const dpa = score(answers, 'dpa'),
    gd = score(answers, 'gdpr');
  const n = answered(answers);
  const g = useMemo(() => gaps(answers, eu), [answers, eu]);
  const tracked = Object.fromEntries(actions.map((a) => [a.control_id, a]));
  const locked = status === 'complete';

  /** @param {number} id @param {import('@/lib/types').Answer} v */
  const setAns = (id, v) => {
    if (locked) return;
    quick.current = true;
    setAnswers((a) => ({ ...a, [id]: a[id] === v ? null : v }));
  };
  /** @param {'in_progress' | 'complete'} s */
  async function setStat(s) {
    try {
      const r = await api(`/api/assessments/${initial.id}`, {
        method: 'PATCH',
        body: { status: s },
      });
      setStatus(r.status);
      setSnaps(r.snapshots);
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  /** @param {import('@/lib/types').ActionDraft} body */
  async function saveAction(body) {
    try {
      const r = await api(`/api/assessments/${initial.id}/actions`, { body });
      setActions((xs) => [...xs.filter((x) => x.control_id !== r.action.control_id), r.action]);
      setTrack(null);
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  /** @param {number} id @param {Partial<Action>} body */
  async function patchAction(id, body) {
    setActions((xs) => xs.map((x) => (x.id === id ? { ...x, ...body } : x)));
    try {
      await api(`/api/actions/${id}`, { method: 'PATCH', body });
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  /** @param {number} id */
  async function delAction(id) {
    try {
      await api(`/api/actions/${id}`, { method: 'DELETE', body: {} });
      setActions((xs) => xs.filter((x) => x.id !== id));
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  async function del() {
    try {
      await api(`/api/assessments/${initial.id}`, { method: 'DELETE', body: {} });
      router.push('/assessments');
      router.refresh();
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  function csv() {
    const rows = /** @type {unknown[][]} */ ([
      ['Organisation', initial.org_name],
      ['Assessment', title],
      ['DPA 2020 score', pct(dpa)],
      ['GDPR score', eu ? pct(gd) : 'N/A'],
      [],
      [
        '#',
        'Area',
        'Control',
        'Answer',
        'Weight',
        'DPA 2020',
        'GDPR',
        'Note',
        'Next step',
        'Owner',
        'Due',
        'Status',
      ],
    ]).concat(
      CONTROLS.map((c) => {
        const t = tracked[c.id];
        return [
          c.id + 1,
          c.cat,
          c.q,
          answers[c.id] == null ? '' : LABEL[String(answers[c.id])],
          c.w,
          c.dpa,
          c.gdpr,
          notes[c.id] || '',
          c.fix,
          t?.owner || '',
          t?.due_date || '',
          t ? /** @type {[string, string]} */ (STATUS.find((s) => s[0] === t.status))[1] : '',
        ];
      }),
    );
    download(
      `privacy-readiness-${(initial.org_name + '-' + title).replace(/\W+/g, '-').toLowerCase()}.csv`,
      toCSV(rows),
      'text/csv',
    );
  }
  /** @param {string} cat @param {'dpa' | 'gdpr'} fw */
  const catScore = (cat, fw) => score(answers, fw, (c) => c.cat === cat);
  const shown = CONTROLS.filter(
    (c) =>
      view === 'all' ||
      (view === 'open'
        ? answers[c.id] == null
        : view === 'gaps'
          ? answers[c.id] != null && answers[c.id] !== 'na' && Number(answers[c.id]) < 1
          : true),
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHead
        title={
          <input
            className="title-in"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Assessment title"
            disabled={locked}
            style={{
              font: 'inherit',
              border: 0,
              background: 'transparent',
              padding: 0,
              width: '100%',
            }}
          />
        }
        sub={
          <>
            {initial.org_name} · {initial.sector || 'Sector not set'} ·{' '}
            {eu
              ? 'Serves EU residents (GDPR applies)'
              : 'No EU residents (GDPR scored for reference only)'}{' '}
            · <SaveState state={save} />
          </>
        }
      >
        <button className="btn ghost noprint" onClick={csv}>
          Export CSV
        </button>
        <button className="btn ghost noprint" onClick={() => window.print()}>
          Print report
        </button>
        {locked ? (
          <button className="btn ghost noprint" onClick={() => setStat('in_progress')}>
            Reopen
          </button>
        ) : (
          <button
            className="btn noprint"
            onClick={() => setStat('complete')}
            disabled={n < CONTROLS.length / 2}
          >
            Mark complete
          </button>
        )}
      </PageHead>
      {err && (
        <div className="err" style={{ marginBottom: 12 }}>
          {err}{' '}
          <button className="btn sm ghost" onClick={() => setErr('')}>
            Dismiss
          </button>
        </div>
      )}
      {locked && (
        <div className="callout" style={{ marginBottom: 12 }}>
          This assessment is marked complete, so answers are locked. Reopen it to make changes.
          Remediation items stay editable.
        </div>
      )}
      <div className="grid split">
        <div>
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              ['assess', 'Assessment'],
              ['results', `Results & gaps (${g.length})`],
              ['plan', `Remediation (${actions.filter((a) => a.status !== 'done').length})`],
              ['history', 'Score history'],
              ['map', 'Statutory map'],
            ]}
          />
          {tab === 'assess' && (
            <Card>
              <div className="row noprint" style={{ marginBottom: 12 }}>
                <Seg
                  value={view}
                  onChange={setView}
                  options={[
                    ['all', 'All controls'],
                    ['open', 'Unanswered'],
                    ['gaps', 'Gaps only'],
                  ]}
                />
              </div>
              {CATS.map((cat) => {
                const cs = shown.filter((c) => c.cat === cat);
                if (!cs.length) return null;
                const cv = catScore(cat, 'dpa');
                return (
                  <div key={cat}>
                    <div className="cat-h">
                      <h3>{cat}</h3>
                      <span className={'tag ' + tone(cv)}>{pct(cv)}</span>
                    </div>
                    {cs.map((c) => {
                      const v = answers[c.id];
                      const off = c.scope === 'gdpr' && !eu;
                      return (
                        <div key={c.id} className={'q' + (off ? ' off' : '')}>
                          <div className="qt">
                            {c.w === 3 && <span className="crit">Critical · </span>}
                            {c.q}
                          </div>
                          <div className="ref">
                            DPA 2020: {c.dpa} · GDPR: {c.gdpr}
                            {off && ' · GDPR-only control, not scored for this organisation'}
                          </div>
                          <div className="ans">
                            {['1', '0.5', '0', 'na'].map((k) => {
                              const val = k === 'na' ? 'na' : +k;
                              return (
                                <button
                                  key={k}
                                  data-v={k}
                                  className={String(v) === k ? 'on' : ''}
                                  aria-pressed={String(v) === k}
                                  disabled={locked}
                                  onClick={() => setAns(c.id, val)}
                                >
                                  {LABEL[k]}
                                </button>
                              );
                            })}
                            <button
                              className="link noprint"
                              onClick={() => setOpenNote((o) => ({ ...o, [c.id]: !o[c.id] }))}
                            >
                              {notes[c.id] ? 'Edit note' : 'Add note'}
                            </button>
                          </div>
                          {(openNote[c.id] || notes[c.id]) && (
                            <textarea
                              placeholder="Evidence, links to documents, or context"
                              value={notes[c.id] || ''}
                              disabled={locked}
                              onChange={(e) => setNotes((x) => ({ ...x, [c.id]: e.target.value }))}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </Card>
          )}
          {tab === 'results' && (
            <Card
              title="Gaps, ranked by risk"
              sub="Weighted by how critical the control is and how far it falls short. Track a gap to give it an owner and a due date."
            >
              {g.length ? (
                g.map((c) => {
                  const t = tracked[c.id];
                  return (
                    <div key={c.id} className={'gap' + (answers[c.id] === 0.5 ? ' p' : '')}>
                      <div className="row">
                        <b>{c.q}</b>
                        <span className="sp" />
                        <span className={'tag ' + (answers[c.id] === 0.5 ? 'warn' : 'bad')}>
                          {LABEL[String(answers[c.id])]}
                        </span>
                      </div>
                      <div className="fx">{c.fix}</div>
                      <div className="row" style={{ marginTop: 6, fontSize: 12 }}>
                        <span className="note">
                          {c.cat} · DPA: {c.dpa} · GDPR: {c.gdpr}
                        </span>
                        <span className="sp" />
                        {t ? (
                          <span className="tag ok">
                            Tracked · {t.owner || 'no owner'}
                            {t.due_date ? ' · ' + F.d(t.due_date, df) : ''}
                          </span>
                        ) : (
                          <button
                            className="btn sm noprint"
                            onClick={() =>
                              setTrack({
                                control_id: c.id,
                                owner: '',
                                due_date: '',
                                note: c.fix,
                                status: 'open',
                              })
                            }
                          >
                            Track
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <Empty title={n ? 'No gaps' : 'Nothing answered yet'}>
                  {n
                    ? 'Every answered control is fully in place.'
                    : 'Answer controls on the Assessment tab to see gaps here.'}
                </Empty>
              )}
            </Card>
          )}
          {tab === 'plan' && (
            <RemediationPlan
              actions={actions}
              today={today}
              onPatch={patchAction}
              onDelete={delAction}
            />
          )}
          {tab === 'history' && <ScoreHistory snaps={snaps} eu={eu} />}
          {tab === 'map' && <StatutoryMap answers={answers} />}
        </div>
        <div className="sticky stack">
          <Card>
            <div className="ring">
              <Ring v={dpa} label="Jamaica DPA 2020" />
              <Ring v={gd} label="EU GDPR" on={eu} />
            </div>
            <div className="row" style={{ fontSize: 13, margin: '14px 0 6px' }}>
              <b>
                {n} of {CONTROLS.length} answered
              </b>
              <span className="sp" />
              <span className={'tag ' + tone(dpa)}>{band(dpa)}</span>
            </div>
            <div className="bar">
              <i style={{ width: `${(n / CONTROLS.length) * 100}%` }} />
            </div>
          </Card>
          <AreaScores scoreOf={catScore} />
          <button
            className="btn ghost noprint"
            style={{ color: 'var(--bad)' }}
            onClick={() => setConfirmDel(true)}
          >
            Delete assessment
          </button>
        </div>
      </div>
      <Modal open={!!track} onClose={() => setTrack(null)} title="Track this gap">
        {track && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              saveAction(track);
            }}
          >
            <p className="sub" style={{ margin: 0 }}>
              <b>{CONTROLS[track.control_id].q}</b>
            </p>
            <label className="f">Owner</label>
            <input
              value={track.owner}
              onChange={(e) => setTrack({ ...track, owner: e.target.value })}
              placeholder="Who will fix it"
              maxLength={80}
              autoFocus
            />
            <label className="f">Due date</label>
            <input
              type="date"
              value={track.due_date}
              onChange={(e) => setTrack({ ...track, due_date: e.target.value })}
            />
            <label className="f">Action</label>
            <textarea
              value={track.note}
              onChange={(e) => setTrack({ ...track, note: e.target.value })}
              maxLength={1000}
            />
            <div className="btns">
              <button className="btn">Add to plan</button>
              <button type="button" className="btn ghost" onClick={() => setTrack(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={confirmDel} onClose={() => setConfirmDel(false)} title="Delete this assessment?">
        <p>
          This removes “{title}”, its score history and its {actions.length} remediation items. It
          can't be undone.
        </p>
        <div className="btns">
          <button className="btn" style={{ background: 'var(--bad)' }} onClick={del}>
            Delete
          </button>
          <button className="btn ghost" onClick={() => setConfirmDel(false)}>
            Cancel
          </button>
        </div>
      </Modal>
      <p className="note" style={{ marginTop: 16 }}>
        <Link href="/assessments">← All assessments</Link>
      </p>
    </>
  );
}
