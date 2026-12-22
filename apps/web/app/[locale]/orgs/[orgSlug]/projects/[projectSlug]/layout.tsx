import { getTranslations } from 'next-intl/server'
import { TabNav } from '@/components/ui/tab-nav'
import { getOrgBySlugOrName } from '@/server/orgs/queries'
import { getProjectBySlug } from '@/server/projects/queries'
import { notFound } from 'next/navigation'

type Props = {
  children: React.ReactNode
  params: Promise<{ orgSlug: string; projectSlug: string }>
}

export default async function ProjectLayout({ children, params }: Props) {
  const { orgSlug, projectSlug } = await params
  const t = await getTranslations('projects')
  const org = await getOrgBySlugOrName(orgSlug)
  if (!org) {
    notFound()
  }

  const project = await getProjectBySlug(org.id, projectSlug)
  if (!project) {
    notFound()
  }

  const tabs = [
    {
      label: t('tabs.flags'),
      href: `/orgs/${orgSlug}/projects/${projectSlug}/flags`
    },
    {
      label: t('tabs.members'),
      href: `/orgs/${orgSlug}/projects/${projectSlug}/members`
    },
    {
      label: t('tabs.settings'),
      href: `/orgs/${orgSlug}/projects/${projectSlug}/settings`
    }
  ]

  if (project.projectRole === 'ADMIN') {
    tabs.splice(1, 0, {
      label: t('tabs.history'),
      href: `/orgs/${orgSlug}/projects/${projectSlug}/history`
    })
  }

  return (
    <>
      <TabNav tabs={tabs} />
      {children}
    </>
  )
}
