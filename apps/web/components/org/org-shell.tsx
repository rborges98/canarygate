'use client'

import { useSelectedLayoutSegments } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Nav } from '@/components/branding/nav'
import { TabNav } from '@/components/ui/tab-nav'
import type { SessionUser } from '@/shared/auth'
import type { Plan } from '@/shared/billing/plans'
import type { ProjectItem } from '@/server/projects/queries'
import { OrgPlanProvider } from '@/components/org/org-plan-context'

type OrgShellProps = {
  orgSlug: string
  orgName: string
  plan: Plan
  earlyAccess?: boolean
  children: React.ReactNode
  user?: SessionUser | null
  projects?: ProjectItem[]
}

export function OrgShell({
  orgSlug,
  orgName,
  plan,
  earlyAccess,
  children,
  user,
  projects
}: OrgShellProps) {
  const t = useTranslations('orgs')
  const segments = useSelectedLayoutSegments().filter(
    (segment) => !(segment.startsWith('(') && segment.endsWith(')'))
  )

  const isProjectDepth =
    segments[0] === 'projects' && segments.length >= 2 && segments[1] !== 'new'
  const projectSlug = isProjectDepth ? segments[1] : null

  const content = projectSlug ? (
    <>
      <Nav
        org={{ label: orgName, orgSlug }}
        project={{ label: projectSlug, projectSlug }}
        user={user}
        projects={projects}
      />
      <div className="relative z-10 flex-1 overflow-y-auto">{children}</div>
    </>
  ) : (
    <>
      <Nav org={{ label: orgName, orgSlug }} user={user} projects={projects} />
      <TabNav
        tabs={[
          { label: t('shell.tabs.projects'), href: `/orgs/${orgSlug}/projects` },
          { label: t('shell.tabs.members'), href: `/orgs/${orgSlug}/members` },
          { label: t('shell.tabs.settings'), href: `/orgs/${orgSlug}/settings` }
        ]}
      />
      <div className="relative z-10 flex-1 overflow-y-auto">{children}</div>
    </>
  )

  return (
    <OrgPlanProvider plan={plan} earlyAccess={earlyAccess}>
      {content}
    </OrgPlanProvider>
  )
}
