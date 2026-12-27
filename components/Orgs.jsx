'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHead, Card, Empty, Modal } from '@pillar/core/ui';
import { api } from '@pillar/core/fmt';

const SECTORS = [
  'Fintech',
  'Banking',
  'Healthcare',
  'E-commerce',
  'Education',
  'Government',
  'Tourism',
  'BPO',
  'Telecoms',
  'Other',
];
/** @typedef {import('@/lib/types').Org} Org */
/** An organisation being added (no id yet) or edited. */
/** @typedef {Omit<Org, 'id' | 'created_at' | 'n_assess'> & Partial<Pick<Org, 'id' | 'n_assess'>>} OrgDraft */
/** @type {OrgDraft} */
const blank = { name: '', sector: 'Fintech', serves_eu: false, contact: '' };

/** @param {{ initial: Org[] }} props */
export default function Orgs({ initial }) {
  const router = useRouter();
  const [orgs, setOrgs] = useState(initial);
  const [edit, setEdit] = useState(/** @type {OrgDraft | null} */ (null));
  const [del, setDel] = useState(/** @type {Org | null} */ (null));
  const [err, setErr] = useState('');
  /** @param {import('react').FormEvent} e */
  async function save(e) {
    e.preventDefault();
    setErr('');
    // The form is only on screen while an organisation is being edited.
    const draft = /** @type {OrgDraft} */ (edit);
    try {
      const r = draft.id
        ? await api(`/api/orgs/${draft.id}`, { method: 'PATCH', body: draft })
        : await api('/api/orgs', { body: draft });
      setOrgs((xs) =>
        [...xs.filter((x) => x.id !== r.org.id), { n_assess: draft.n_assess || 0, ...r.org }].sort(
          (a, b) => a.name.localeCompare(b.name),
        ),
      );
      setEdit(null);
      router.refresh();
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  async function remove() {
    // Only reachable from the delete dialog, which is open while del is set.
    const gone = /** @type {Org} */ (del);
    try {
      await api(`/api/orgs/${gone.id}`, { method: 'DELETE', body: {} });
      setOrgs((xs) => xs.filter((x) => x.id !== gone.id));
      setDel(null);
      router.refresh();
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    }
  }
  return (
    <>
      <PageHead
        title="Organisations"
        sub="The businesses you assess. Whether an organisation serves EU residents decides if the GDPR score counts."
      >
        <button className="btn" onClick={() => setEdit({ ...blank })}>
          Add organisation
        </button>
      </PageHead>
      <Card>
        {orgs.length ? (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Sector</th>
                  <th>Serves EU residents</th>
                  <th>Privacy contact</th>
                  <th>Assessments</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <b>{o.name}</b>
                    </td>
                    <td>{o.sector}</td>
                    <td>
                      {o.serves_eu ? (
                        <span className="tag ok">Yes</span>
                      ) : (
                        <span className="tag">No</span>
                      )}
                    </td>
                    <td className="note">{o.contact}</td>
                    <td>{o.n_assess}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn sm ghost" onClick={() => setEdit({ ...o })}>
                        Edit
                      </button>{' '}
                      <button className="btn sm ghost" onClick={() => setDel(o)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No organisations yet">Add the first organisation you want to assess.</Empty>
        )}
      </Card>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit organisation' : 'Add organisation'}
      >
        {edit && (
          <form className="stack" onSubmit={save}>
            <label className="f">Name</label>
            <input
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              required
              maxLength={120}
              autoFocus
            />
            <label className="f">Sector</label>
            <select
              value={edit.sector}
              onChange={(e) => setEdit({ ...edit, sector: e.target.value })}
            >
              {SECTORS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <label className="f">Privacy contact email</label>
            <input
              value={edit.contact}
              onChange={(e) => setEdit({ ...edit, contact: e.target.value })}
              maxLength={160}
            />
            <label className="row" style={{ gap: 8, fontWeight: 600 }}>
              <input
                type="checkbox"
                style={{ width: 'auto' }}
                checked={edit.serves_eu}
                onChange={(e) => setEdit({ ...edit, serves_eu: e.target.checked })}
              />{' '}
              Offers goods or services to people in the EU
            </label>
            {err && <div className="err">{err}</div>}
            <div className="btns">
              <button className="btn">Save</button>
              <button type="button" className="btn ghost" onClick={() => setEdit(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={!!del} onClose={() => setDel(null)} title="Delete organisation?">
        {del && (
          <>
            <p>
              This removes {del.name} and its {del.n_assess} assessment
              {del.n_assess === 1 ? '' : 's'}, with all their history and remediation items.
            </p>
            {err && <div className="err">{err}</div>}
            <div className="btns">
              <button className="btn" style={{ background: 'var(--bad)' }} onClick={remove}>
                Delete
              </button>
              <button className="btn ghost" onClick={() => setDel(null)}>
                Cancel
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
