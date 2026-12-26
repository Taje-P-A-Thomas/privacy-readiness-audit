import { handler, str, fail } from '@pillar/core/route';
import { db } from '@/lib/db';
import { listOrgs } from '@/lib/data';
export const dynamic = 'force-dynamic';
export const GET = handler(db, async ({ user }) => ({ orgs: await listOrgs(user.id) }));
export const POST = handler(db, async ({ user, body }) => {
  const name = str(body.name, 120);
  if (!name) throw fail(400, 'Give the organisation a name.');
  const org = await db.one(
    'INSERT INTO dpa_orgs (user_id, name, sector, serves_eu, contact) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [user.id, name, str(body.sector, 60), !!body.serves_eu, str(body.contact, 160)],
  );
  return { org };
});
