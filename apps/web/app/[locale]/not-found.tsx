import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { StatusPage } from '@/components/branding/status-page'
import { getSession } from '@/shared/auth'

export default async function NotFound() {
  const [session, t] = await Promise.all([
    getSession(),
    getTranslations('errors')
  ])

  return (
    <StatusPage
      code="404"
      badge={t('notFound.badge')}
      title={t('notFound.title')}
      description={t('notFound.description')}
      accent="red"
      user={session?.user ?? null}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/login"
          className="bg-cg-indigo-400 hover:bg-cg-indigo-300 rounded-lg px-5 py-3 text-[13px] font-semibold text-white transition-colors"
        >
          {t('goToLogin')}
        </Link>
        <Link
          href="/"
          className="border-cg-bg-100 text-cg-neutral-200 hover:bg-cg-white-200 rounded-lg border px-5 py-3 text-[13px] font-semibold transition-colors"
        >
          {t('backToHome')}
        </Link>
      </div>
    </StatusPage>
  )
}
