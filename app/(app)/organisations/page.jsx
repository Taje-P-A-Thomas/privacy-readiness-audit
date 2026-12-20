import { requireUser } from '@pillar/core/auth';
import { db } from '@/lib/db';
import { listOrgs, plain } from '@/lib/data';
import Orgs from '@/components/Orgs';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const user = await requireUser(db);
  return <Orgs initial={plain(await listOrgs(user.id))} />;
}
