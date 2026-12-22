import { getProjects } from '@/server/projects/queries'
import { getOrgBySlugOrName } from '@/server/orgs/queries'
import { ProjectsList } from '@/components/org/projects-list'
import { getSessionOrRedirect } from '@/shared/auth'
import { PLAN_LIMITS } from '@/shared/billing/plans'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ orgSlug: string }>
}

export default async function OrgProjectsPage({ params }: Props) {
  const { orgSlug } = await params
  await getSessionOrRedirect()
  const org = await getOrgBySlugOrName(orgSlug)
  if (!org) {
    notFound()
  }

  const { items: projects, total, page: currentPage, pageSize } =
    await getProjects(org.id, 1)

  const projectsBlocked = total >= PLAN_LIMITS[org.plan].maxProjectsPerOrg

  return (
    <ProjectsList
      projects={projects}
      orgId={org.id}
      orgSlug={orgSlug}
      total={total}
      page={currentPage}
      pageSize={pageSize}
      plan={org.plan}
      projectsBlocked={projectsBlocked}
    />
  )
}