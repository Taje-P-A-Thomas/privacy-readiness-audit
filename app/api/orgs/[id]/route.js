import { handler, str, int, fail } from '@pillar/core/route';
import { db, saveAssessment } from '@/lib/db';
export const dynamic = 'force-dynamic';
export const PATCH = handler(db, async ({ user, params, body }) => {
  const id = int(params.id);
  const cur = await db.one('SELECT * FROM dpa_orgs WHERE id = $1 AND user_id = $2', [id, user.id]);
  if (!cur) throw fail(404, 'Organisation not found.');
  const name = body.name != null ? str(body.name, 120) : cur.name;
  if (!name) throw fail(400, 'Give the organisation a name.');
  const org = await db.one(
    'UPDATE dpa_orgs SET name=$1, sector=$2, serves_eu=$3, contact=$4 WHERE id=$5 RETURNING *',
    [
      name,
      body.sector != null ? str(body.sector, 60) : cur.sector,
      body.serves_eu != null ? !!body.serves_eu : cur.serves_eu,
      body.contact != null ? str(body.contact, 160) : cur.contact,
      id,
    ],
  );
  // EU scope affects the GDPR score, so re-score this organisation's assessments.
  if (org.serves_eu !== cur.serves_eu) {
    const rows = await db.q('SELECT id FROM dpa_assessments WHERE org_id = $1', [id]);
    for (const r of rows) await saveAssessment(user.id, r.id, {});
  }
  return { org };
});
export const DELETE = handler(db, async ({ user, params }) => {
  const r = await db.q('DELETE FROM dpa_orgs WHERE id = $1 AND user_id = $2 RETURNING id', [
    int(params.id),
    user.id,
  ]);
  if (!r.length) throw fail(404, 'Organisation not found.');
  return { ok: true };
});
