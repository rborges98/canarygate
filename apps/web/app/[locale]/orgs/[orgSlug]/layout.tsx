import { OrgShell } from '@/components/org/org-shell'
import { FlagStreamRefresher } from '@/components/project/flag-stream-refresher'
import { getOrgBySlugOrName } from '@/server/orgs/queries'
import { getAllProjects } from '@/server/projects/queries'
import { getSessionOrRedirect } from '@/shared/auth'
import { planForOrg } from '@/shared/billing/plans'

type Props = {
  children: React.ReactNode
  params: Promise<{ orgSlug: string }>
}

export default async function OrgLayout({ children, params }: Props) {
  const session = await getSessionOrRedirect()
  const { orgSlug } = await params
  const org = await getOrgBySlugOrName(orgSlug)
  const orgName = org?.name ?? orgSlug
  const plan = org ? planForOrg(org) : 'free'
  const earlyAccess = org?.earlyAccess ?? false
  const projects = org ? await getAllProjects(org.id) : []

  return (
    <div className="bg-cg-bg-400 relative flex h-screen flex-col overflow-x-hidden">
      <FlagStreamRefresher />
      <OrgShell
        orgSlug={orgSlug}
        orgName={orgName}
        plan={plan}
        earlyAccess={earlyAccess}
        user={session.user}
        projects={projects}
      >
        {children}
      </OrgShell>
    </div>
  )
}
