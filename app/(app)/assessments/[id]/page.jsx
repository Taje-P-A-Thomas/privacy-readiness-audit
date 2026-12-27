import { notFound } from 'next/navigation';
import { requireUser } from '@pillar/core/auth';
import { db } from '@/lib/db';
import { getAssessment, plain } from '@/lib/data';
import AssessmentEditor from '@/components/AssessmentEditor';
export const dynamic = 'force-dynamic';
/** @param {Pick<import('@pillar/core/meta').PageProps, 'params'>} props */
export default async function Page({ params }) {
  const user = await requireUser(db);
  const id = Number.parseInt((await params).id, 10);
  const a = Number.isFinite(id) ? await getAssessment(user.id, id) : null;
  if (!a) notFound();
  return <AssessmentEditor initial={plain(a)} />;
}
