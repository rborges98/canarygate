'use client'

import { useParams } from 'next/navigation'
import { useLocale } from 'next-intl'
import { useTransition } from 'react'
import { usePathname, useRouter } from '@/i18n/navigation'
import { routing, type AppLocale } from '@/i18n/routing'
import { Select } from '@/components/ui/select'

const LOCALE_LABELS: Record<string, string> = {
  pt: 'PT',
  en: 'EN'
}

type LanguageSwitcherProps = {
  className?: string
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useLocale()
  const pathname = usePathname()
  const params = useParams()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function onChange(nextLocale: string) {
    if (nextLocale === locale) {
      return
    }

    startTransition(() => {
      router.replace(
        // @ts-expect-error -- pathname and params always match the current route
        { pathname, params },
        { locale: nextLocale as AppLocale }
      )
    })
  }

  return (
    <Select
      variant="compact"
      aria-label="Language"
      value={locale}
      disabled={isPending}
      containerClassName={className}
      onChange={(event) => onChange(event.target.value)}
      options={routing.locales.map((value) => ({
        value,
        label: LOCALE_LABELS[value] ?? value.toUpperCase()
      }))}
    />
  )
}

export default LanguageSwitcher
