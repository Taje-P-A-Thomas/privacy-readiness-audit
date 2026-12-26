import { handler, int, str, date, fail } from '@pillar/core/route';
import { db } from '@/lib/db';
import { CONTROLS } from '@/lib/controls';
export const dynamic = 'force-dynamic';
// Create or update the remediation item for one control.
export const POST = handler(db, async ({ user, params, body }) => {
  const aid = int(params.id);
  const ctl = CONTROLS[int(body.control_id)];
  if (!ctl) throw fail(400, 'Unknown control.');
  const own = await db.one('SELECT id FROM dpa_assessments WHERE id = $1 AND user_id = $2', [
    aid,
    user.id,
  ]);
  if (!own) throw fail(404, 'Assessment not found.');
  const status = ['open', 'in_progress', 'done'].includes(body.status) ? body.status : 'open';
  const action = await db.one(
    `INSERT INTO dpa_actions (assessment_id, control_id, owner, due_date, status, note) VALUES ($1,$2,$3,$4,$5,$6)
    ON CONFLICT (assessment_id, control_id) DO UPDATE SET owner = EXCLUDED.owner, due_date = EXCLUDED.due_date, status = EXCLUDED.status, note = EXCLUDED.note, updated_at = now()
    RETURNING id, control_id, owner, to_char(due_date, 'YYYY-MM-DD') AS due_date, status, note, updated_at`,
    [
      aid,
      ctl.id,
      str(body.owner, 80),
      date(body.due_date),
      status,
      str(body.note ?? ctl.fix, 1000),
    ],
  );
  return { action };
});
