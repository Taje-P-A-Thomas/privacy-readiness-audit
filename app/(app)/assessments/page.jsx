import { requireUser } from '@pillar/core/auth';
import { db } from '@/lib/db';
import { listAssessments, listOrgs, plain } from '@/lib/data';
import AssessmentList from '@/components/AssessmentList';
export const dynamic = 'force-dynamic';
/** @param {Pick<import('@pillar/core/meta').PageProps, 'searchParams'>} props */
export default async function Page({ searchParams }) {
  const user = await requireUser(db);
  const sp = await searchParams;
  const [as, orgs] = await Promise.all([listAssessments(user.id), listOrgs(user.id)]);
  return <AssessmentList assessments={plain(as)} orgs={plain(orgs)} startNew={sp?.new === '1'} />;
}
