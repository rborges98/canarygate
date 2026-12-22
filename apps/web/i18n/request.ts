import { hasLocale } from 'next-intl'
import type { AbstractIntlMessages } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import { routing, type AppLocale } from './routing'

const loadMessages = {
  pt: () => import('./messages/pt'),
  en: () => import('./messages/en')
} satisfies Record<AppLocale, () => Promise<{ default: AbstractIntlMessages }>>

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale

  const messages = (await loadMessages[locale]()).default

  return { locale, messages }
})
