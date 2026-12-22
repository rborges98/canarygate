import { getFlags, getProjectFlagCount } from '@/server/flags/queries'
import { getOrgBySlugOrName } from '@/server/orgs/queries'
import { getProjectBySlug } from '@/server/projects/queries'
import { FlagsList } from '@/components/project/flags-list'
import { getSessionOrRedirect } from '@/shared/auth'
import { PLAN_LIMITS } from '@/shared/billing/plans'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ orgSlug: string; projectSlug: string }>
}

export default async function DevelopmentFlagsPage({ params }: Props) {
  const { orgSlug, projectSlug } = await params
  await getSessionOrRedirect()

  const org = await getOrgBySlugOrName(orgSlug)
  if (!org) notFound()

  const project = await getProjectBySlug(org.id, projectSlug)
  if (!project) notFound()

  const {
    items: flags,
    total,
    page: currentPage,
    pageSize
  } = await getFlags(org.id, project.id, 'development', 1)

  const totalFlags = await getProjectFlagCount(org.id, project.id)
  const createFlagBlocked =
    totalFlags >= PLAN_LIMITS[org.plan].maxFlagsPerProject

  return (
    <FlagsList
      flags={flags}
      orgId={org.id}
      projectId={project.id}
      orgSlug={orgSlug}
      projectSlug={projectSlug}
      currentEnv="development"
      total={total}
      page={currentPage}
      pageSize={pageSize}
      plan={org.plan}
      createFlagBlocked={createFlagBlocked}
    />
  )
}