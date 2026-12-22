import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Nav } from '@/components/branding/nav'
import { getSession } from '@/shared/auth'
import { LandingFooter } from '@/components/home/footer'

export const metadata: Metadata = {
  title: 'Privacy Policy — CanaryGate',
  description:
    'How CanaryGate collects, uses, and protects your personal data, in compliance with the LGPD (Law No. 13.709/2018).',
  alternates: {
    canonical: '/privacy'
  },
  openGraph: {
    type: 'website',
    url: '/privacy',
    siteName: 'CanaryGate',
    locale: 'en_US',
    title: 'Privacy Policy — CanaryGate',
    description:
      'How CanaryGate collects, uses, and protects your personal data, in compliance with the LGPD (Law No. 13.709/2018).'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy — CanaryGate',
    description:
      'How CanaryGate collects, uses, and protects your personal data, in compliance with the LGPD (Law No. 13.709/2018).'
  },
  robots: {
    index: true,
    follow: true
  }
}

const S31_ITEMS = [
  'privacy.sections.s3.s31Items.0',
  'privacy.sections.s3.s31Items.1',
  'privacy.sections.s3.s31Items.2'
] as const

const S33_ITEMS = [
  'privacy.sections.s3.s33Items.0',
  'privacy.sections.s3.s33Items.1',
  'privacy.sections.s3.s33Items.2',
  'privacy.sections.s3.s33Items.3'
] as const

const S34_ITEMS = [
  'privacy.sections.s3.s34Items.0',
  'privacy.sections.s3.s34Items.1',
  'privacy.sections.s3.s34Items.2',
  'privacy.sections.s3.s34Items.3'
] as const

const S51_ITEMS = [
  'privacy.sections.s5.s51Items.0',
  'privacy.sections.s5.s51Items.1'
] as const

const S8_ITEMS = [
  'privacy.sections.s8.items.0',
  'privacy.sections.s8.items.1',
  'privacy.sections.s8.items.2',
  'privacy.sections.s8.items.3',
  'privacy.sections.s8.items.4',
  'privacy.sections.s8.items.5',
  'privacy.sections.s8.items.6',
  'privacy.sections.s8.items.7',
  'privacy.sections.s8.items.8'
] as const

const S9_ITEMS = [
  'privacy.sections.s9.items.0',
  'privacy.sections.s9.items.1',
  'privacy.sections.s9.items.2',
  'privacy.sections.s9.items.3',
  'privacy.sections.s9.items.4'
] as const

const S4_ROWS = ['0', '1', '2', '3', '4', '5', '6', '7'] as const
const S7_ROWS = ['0', '1', '2', '3', '4', '5'] as const
const S10_ROWS = ['0', '1'] as const

export default async function PrivacyPage() {
  const [session, t] = await Promise.all([
    getSession(),
    getTranslations('home')
  ])

  return (
    <main className="bg-background text-cg-neutral-100">
      <Nav user={session?.user ?? null} />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <div className="border-cg-bg-100 mb-12 border-b pb-8">
          <h1 className="text-cg-neutral-100 text-3xl font-bold">
            {t('privacy.title')}
          </h1>
          <p className="text-cg-neutral-500 mt-3 text-sm">
            {t('privacy.version')}
          </p>
          <p className="text-cg-neutral-400 mt-3 text-sm leading-relaxed">
            {t.rich('privacy.intro', {
              law: (chunks) => (
                <span className="text-cg-neutral-300">{chunks}</span>
              )
            })}
          </p>
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s1.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s1.intro')}</p>
              <ul className="border-cg-bg-100 space-y-1.5 border-l pl-4">
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s1.nameLabel')}
                  </span>{' '}
                  {t('privacy.sections.s1.nameValue')}
                </li>
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s1.cnpjLabel')}
                  </span>{' '}
                  {t('privacy.sections.s1.cnpjValue')}
                </li>
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s1.emailLabel')}
                  </span>{' '}
                  <a
                    href="mailto:rcborges98@gmail.com"
                    className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                  >
                    rcborges98@gmail.com
                  </a>
                </li>
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s1.serviceLabel')}
                  </span>{' '}
                  {t('privacy.sections.s1.serviceValue')}
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s2.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s2.intro')}</p>
              <ul className="border-cg-bg-100 space-y-1.5 border-l pl-4">
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s2.nameLabel')}
                  </span>{' '}
                  {t('privacy.sections.s2.nameValue')}
                </li>
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s2.emailLabel')}
                  </span>{' '}
                  <a
                    href="mailto:rcborges98@gmail.com"
                    className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                  >
                    rcborges98@gmail.com
                  </a>
                </li>
              </ul>
              <p>{t('privacy.sections.s2.outro')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s3.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-4 text-sm leading-relaxed">
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s3.s31Title')}
                </h3>
                <ul className="list-inside list-disc space-y-1 pl-2">
                  {S31_ITEMS.map((key) => (
                    <li key={key}>{t(key)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s3.s32Title')}
                </h3>
                <ul className="list-inside list-disc space-y-1 pl-2">
                  <li>
                    {t.rich('privacy.sections.s3.s32Item', {
                      em: (chunks) => <em>{chunks}</em>
                    })}
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s3.s33Title')}
                </h3>
                <ul className="list-inside list-disc space-y-1 pl-2">
                  {S33_ITEMS.map((key) => (
                    <li key={key}>{t(key)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s3.s34Title')}
                </h3>
                <ul className="list-inside list-disc space-y-1 pl-2">
                  {S34_ITEMS.map((key) => (
                    <li key={key}>{t(key)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s3.s35Title')}
                </h3>
                <ul className="list-inside list-disc space-y-1 pl-2">
                  <li>{t('privacy.sections.s3.s35Items.0')}</li>
                </ul>
              </div>
              <p className="text-cg-neutral-500 italic">
                {t('privacy.sections.s3.note')}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s4.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s4.intro')}</p>
              <div className="border-cg-bg-100 overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-cg-bg-100 bg-cg-bg-100/50 border-b">
                      <th className="text-cg-neutral-200 w-3/5 px-4 py-3 font-semibold">
                        {t('privacy.sections.s4.purposeHeader')}
                      </th>
                      <th className="text-cg-neutral-200 w-2/5 px-4 py-3 font-semibold">
                        {t('privacy.sections.s4.basisHeader')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-cg-bg-100 divide-y">
                    {S4_ROWS.map((row) => (
                      <tr key={row}>
                        <td className="text-cg-neutral-300 px-4 py-3">
                          {t(`privacy.sections.s4.rows.${row}.purpose`)}
                        </td>
                        <td className="text-cg-neutral-400 px-4 py-3">
                          {t(`privacy.sections.s4.rows.${row}.basis`)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s5.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-4 text-sm leading-relaxed">
              <p className="text-cg-neutral-200 font-medium">
                {t('privacy.sections.s5.noSell')}
              </p>
              <p>{t('privacy.sections.s5.intro')}</p>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s5.s51Title')}
                </h3>
                <ul className="border-cg-bg-100 space-y-2 border-l pl-4">
                  {S51_ITEMS.map((key) => (
                    <li key={key}>
                      {t.rich(key, {
                        name: (chunks) => (
                          <span className="text-cg-neutral-200">
                            {chunks}
                          </span>
                        )
                      })}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s5.s52Title')}
                </h3>
                <p>{t('privacy.sections.s5.s52Body')}</p>
              </div>
              <div>
                <h3 className="text-cg-neutral-200 mb-2 font-medium">
                  {t('privacy.sections.s5.s53Title')}
                </h3>
                <p>{t('privacy.sections.s5.s53Body')}</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s6.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s6.p1')}</p>
              <p>{t('privacy.sections.s6.p2')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s7.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s7.intro')}</p>
              <div className="border-cg-bg-100 overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-cg-bg-100 bg-cg-bg-100/50 border-b">
                      <th className="text-cg-neutral-200 w-3/5 px-4 py-3 font-semibold">
                        {t('privacy.sections.s7.categoryHeader')}
                      </th>
                      <th className="text-cg-neutral-200 w-2/5 px-4 py-3 font-semibold">
                        {t('privacy.sections.s7.periodHeader')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-cg-bg-100 divide-y">
                    {S7_ROWS.map((row) => (
                      <tr key={row}>
                        <td className="text-cg-neutral-300 px-4 py-3">
                          {t(`privacy.sections.s7.rows.${row}.category`)}
                        </td>
                        <td className="text-cg-neutral-400 px-4 py-3">
                          {t(`privacy.sections.s7.rows.${row}.period`)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{t('privacy.sections.s7.outro')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s8.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s8.intro')}</p>
              <ul className="border-cg-bg-100 space-y-2 border-l pl-4">
                {S8_ITEMS.map((key) => (
                  <li key={key}>
                    {t.rich(key, {
                      b: (chunks) => (
                        <span className="text-cg-neutral-200">{chunks}</span>
                      )
                    })}
                  </li>
                ))}
              </ul>
              <div className="bg-cg-bg-100/40 border-cg-bg-100 mt-4 rounded-lg border p-4">
                <p className="text-cg-neutral-200 mb-1 font-medium">
                  {t('privacy.sections.s8.boxTitle')}
                </p>
                <p>
                  {t.rich('privacy.sections.s8.boxBody', {
                    email: 'rcborges98@gmail.com',
                    mail: (chunks) => (
                      <a
                        href="mailto:rcborges98@gmail.com"
                        className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                      >
                        {chunks}
                      </a>
                    ),
                    subject: (chunks) => (
                      <span className="text-cg-neutral-200">{chunks}</span>
                    )
                  })}
                </p>
                <p className="mt-2">
                  {t.rich('privacy.sections.s8.boxAnpd', {
                    url: 'www.gov.br/anpd',
                    anpd: (chunks) => (
                      <a
                        href="https://www.gov.br/anpd"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                      >
                        {chunks}
                      </a>
                    )
                  })}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s9.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s9.intro')}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-2">
                {S9_ITEMS.map((key) => (
                  <li key={key}>{t(key)}</li>
                ))}
              </ul>
              <p>{t('privacy.sections.s9.outro')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s10.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s10.intro')}</p>
              <div className="border-cg-bg-100 overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-cg-bg-100 bg-cg-bg-100/50 border-b">
                      <th className="text-cg-neutral-200 px-4 py-3 font-semibold">
                        {t('privacy.sections.s10.typeHeader')}
                      </th>
                      <th className="text-cg-neutral-200 px-4 py-3 font-semibold">
                        {t('privacy.sections.s10.purposeHeader')}
                      </th>
                      <th className="text-cg-neutral-200 px-4 py-3 font-semibold">
                        {t('privacy.sections.s10.requiredHeader')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-cg-bg-100 divide-y">
                    {S10_ROWS.map((row) => (
                      <tr key={row}>
                        <td className="text-cg-neutral-300 px-4 py-3">
                          {t(`privacy.sections.s10.rows.${row}.type`)}
                        </td>
                        <td className="text-cg-neutral-400 px-4 py-3">
                          {t(`privacy.sections.s10.rows.${row}.purpose`)}
                        </td>
                        <td className="text-cg-neutral-400 px-4 py-3">
                          {t(`privacy.sections.s10.rows.${row}.required`)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{t('privacy.sections.s10.outro')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s11.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s11.p1')}</p>
              <p>{t('privacy.sections.s11.p2')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s12.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s12.p1')}</p>
              <p>{t('privacy.sections.s12.p2')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('privacy.sections.s13.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('privacy.sections.s13.intro')}</p>
              <ul className="border-cg-bg-100 space-y-1.5 border-l pl-4">
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s13.dpoLabel')}
                  </span>{' '}
                  {t('privacy.sections.s13.dpoValue')}
                </li>
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s13.emailLabel')}
                  </span>{' '}
                  <a
                    href="mailto:rcborges98@gmail.com"
                    className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                  >
                    rcborges98@gmail.com
                  </a>
                </li>
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('privacy.sections.s13.authorityLabel')}
                  </span>{' '}
                  <a
                    href="https://www.gov.br/anpd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                  >
                    www.gov.br/anpd
                  </a>{' '}
                  | ouvidoria@anpd.gov.br
                </li>
              </ul>
            </div>
          </section>
        </div>

        <div className="border-cg-bg-100 mt-16 border-t pt-8">
          <p className="text-cg-neutral-600 text-xs">
            {t('privacy.footer', { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>

      <LandingFooter />
    </main>
  )
}
