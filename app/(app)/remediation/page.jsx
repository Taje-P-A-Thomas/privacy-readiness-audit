import { requireUser } from '@pillar/core/auth';
import { db } from '@/lib/db';
import { listActions, plain } from '@/lib/data';
import Remediation from '@/components/Remediation';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const user = await requireUser(db);
  return <Remediation initial={plain(await listActions(user.id))} />;
}
