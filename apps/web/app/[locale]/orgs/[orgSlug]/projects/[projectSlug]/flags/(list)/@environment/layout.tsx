import { getTranslations } from 'next-intl/server'
import { TabNav } from '@/components/ui/tab-nav'

type Props = {
  children: React.ReactNode
  params: Promise<{ orgSlug: string; projectSlug: string }>
}

export default async function EnvironmentLayout({ children, params }: Props) {
  const { orgSlug, projectSlug } = await params
  const t = await getTranslations('flags')
  const base = `/orgs/${orgSlug}/projects/${projectSlug}/flags`

  return (
    <div>
      <TabNav
        prefetch
        tabs={[
          { label: t('environments.production'), href: `${base}/production` },
          { label: t('environments.staging'), href: `${base}/staging` },
          { label: t('environments.development'), href: `${base}/development` }
        ]}
      />
      {children}
    </div>
  )
}
