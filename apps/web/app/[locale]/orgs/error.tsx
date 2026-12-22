'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { StatusPage } from '@/components/branding/status-page'
import { getErrorVariant } from '@/shared/error-copy'

type Props = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function OrgsError({ error, reset }: Props) {
  const t = useTranslations('errors')

  useEffect(() => {
    console.error(error)
  }, [error])

  const variant = getErrorVariant(error)

  return (
    <StatusPage
      code="500"
      badge={t(`${variant}.badge`)}
      title={t(`${variant}.title`)}
      description={t(`${variant}.description`)}
      accent="amber"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => reset()}
          className="bg-cg-indigo-400 hover:bg-cg-indigo-300 rounded-lg px-5 py-3 text-[13px] font-semibold text-white transition-colors"
        >
          {t('tryAgain')}
        </button>
        <Link
          href="/orgs"
          className="border-cg-bg-100 text-cg-neutral-200 hover:bg-cg-white-200 rounded-lg border px-5 py-3 text-[13px] font-semibold transition-colors"
        >
          {t('goToOrganizations')}
        </Link>
      </div>
    </StatusPage>
  )
}
