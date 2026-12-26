import { handler, int, fail } from '@pillar/core/route';
import { db, saveAssessment } from '@/lib/db';
import { getAssessment } from '@/lib/data';
export const dynamic = 'force-dynamic';
export const GET = handler(db, async ({ user, params }) => {
  const a = await getAssessment(user.id, int(params.id));
  if (!a) throw fail(404, 'Assessment not found.');
  return { assessment: a };
});
export const PATCH = handler(db, async ({ user, params, body }) => {
  const id = int(params.id);
  const patch = {};
  if (body.answers && typeof body.answers === 'object') patch.answers = { ...body.answers };
  if (body.notes && typeof body.notes === 'object')
    patch.notes = Object.fromEntries(
      Object.entries(body.notes)
        .map(([k, v]) => [k, String(v ?? '').slice(0, 2000)])
        .filter(([, v]) => v),
    );
  if (body.title != null) patch.title = body.title;
  if (body.status != null) patch.status = body.status;
  const r = await saveAssessment(user.id, id, patch);
  if (!r) throw fail(404, 'Assessment not found.');
  const snapshots = await db.q(
    'SELECT dpa, gdpr, answered, taken_at FROM dpa_snapshots WHERE assessment_id = $1 ORDER BY taken_at',
    [id],
  );
  return {
    dpa_score: r.dpa_score,
    gdpr_score: r.gdpr_score,
    answered: r.answered,
    status: r.status,
    title: r.title,
    updated_at: r.updated_at,
    snapshots,
  };
});
export const DELETE = handler(db, async ({ user, params }) => {
  const r = await db.q('DELETE FROM dpa_assessments WHERE id = $1 AND user_id = $2 RETURNING id', [
    int(params.id),
    user.id,
  ]);
  if (!r.length) throw fail(404, 'Assessment not found.');
  return { ok: true };
});
