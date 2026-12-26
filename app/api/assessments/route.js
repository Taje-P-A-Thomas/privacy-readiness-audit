import { handler, str, int, fail } from '@pillar/core/route';
import { db, saveAssessment } from '@/lib/db';
import { listAssessments } from '@/lib/data';
export const dynamic = 'force-dynamic';
export const GET = handler(db, async ({ user }) => ({
  assessments: await listAssessments(user.id),
}));
export const POST = handler(db, async ({ user, body }) => {
  const orgId = int(body.org_id);
  const org = await db.one('SELECT id FROM dpa_orgs WHERE id = $1 AND user_id = $2', [
    orgId,
    user.id,
  ]);
  if (!org) throw fail(400, 'Pick one of your organisations.');
  let answers = {};
  // Optionally start from a copy of an earlier assessment's answers.
  if (body.copy_from) {
    const src = await db.one('SELECT answers FROM dpa_assessments WHERE id = $1 AND user_id = $2', [
      int(body.copy_from),
      user.id,
    ]);
    if (src) answers = src.answers;
  }
  const a = await db.one(
    `INSERT INTO dpa_assessments (user_id, org_id, title, answers) VALUES ($1,$2,$3,$4) RETURNING id`,
    [user.id, orgId, str(body.title, 120) || 'Readiness assessment', answers],
  );
  await db.q(
    'INSERT INTO dpa_snapshots (assessment_id, dpa, gdpr, answered) VALUES ($1, NULL, NULL, 0)',
    [a.id],
  );
  if (Object.keys(answers).length) await saveAssessment(user.id, a.id, {});
  return { id: a.id };
});
