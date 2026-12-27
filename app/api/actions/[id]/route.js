import { handler, int, str, date, fail } from '@pillar/core/route';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
/** @param {number} uid @param {number} id */
const own = (uid, id) =>
  db.one(
    `SELECT x.* FROM dpa_actions x JOIN dpa_assessments a ON a.id = x.assessment_id WHERE x.id = $1 AND a.user_id = $2`,
    [id, uid],
  );
export const PATCH = handler(db, async ({ user, params, body }) => {
  const id = int(params.id);
  const cur = await own(user.id, id);
  if (!cur) throw fail(404, 'Action not found.');
  const status = ['open', 'in_progress', 'done'].includes(body.status) ? body.status : cur.status;
  const action = await db.one(
    `UPDATE dpa_actions SET owner=$1, due_date=$2, status=$3, note=$4, updated_at=now() WHERE id=$5
    RETURNING id, control_id, owner, to_char(due_date, 'YYYY-MM-DD') AS due_date, status, note, updated_at`,
    [
      body.owner != null ? str(body.owner, 80) : cur.owner,
      body.due_date !== undefined ? date(body.due_date) : cur.due_date,
      status,
      body.note != null ? str(body.note, 1000) : cur.note,
      id,
    ],
  );
  return { action };
});
export const DELETE = handler(db, async ({ user, params }) => {
  const id = int(params.id);
  if (!(await own(user.id, id))) throw fail(404, 'Action not found.');
  await db.q('DELETE FROM dpa_actions WHERE id = $1', [id]);
  return { ok: true };
});
