import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Nav } from '@/components/branding/nav'
import { getSession } from '@/shared/auth'
import { Link } from '@/i18n/navigation'
import { LandingFooter } from '@/components/home/footer'

export const metadata: Metadata = {
  title: 'Terms of Use — CanaryGate',
  description:
    'Terms and conditions of use of the CanaryGate platform. Read before creating your account.',
  alternates: {
    canonical: '/terms'
  },
  openGraph: {
    type: 'website',
    url: '/terms',
    siteName: 'CanaryGate',
    locale: 'en_US',
    title: 'Terms of Use — CanaryGate',
    description:
      'Terms and conditions of use of the CanaryGate platform. Read before creating your account.'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms of Use — CanaryGate',
    description:
      'Terms and conditions of use of the CanaryGate platform. Read before creating your account.'
  },
  robots: {
    index: true,
    follow: true
  }
}

const S2_ITEMS = [
  'terms.sections.s2.items.0',
  'terms.sections.s2.items.1',
  'terms.sections.s2.items.2',
  'terms.sections.s2.items.3'
] as const

const S3_ITEMS = [
  'terms.sections.s3.items.0',
  'terms.sections.s3.items.1',
  'terms.sections.s3.items.2',
  'terms.sections.s3.items.3',
  'terms.sections.s3.items.4'
] as const

const S7_ITEMS = [
  'terms.sections.s7.items.0',
  'terms.sections.s7.items.1',
  'terms.sections.s7.items.2',
  'terms.sections.s7.items.3',
  'terms.sections.s7.items.4',
  'terms.sections.s7.items.5',
  'terms.sections.s7.items.6',
  'terms.sections.s7.items.7'
] as const

const S12_ITEMS = [
  'terms.sections.s12.items.0',
  'terms.sections.s12.items.1',
  'terms.sections.s12.items.2',
  'terms.sections.s12.items.3'
] as const

const MAIL_LINK_CLASS =
  'text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors'

export default async function TermsPage() {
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
            {t('terms.title')}
          </h1>
          <p className="text-cg-neutral-500 mt-3 text-sm">
            {t('terms.version')}
          </p>
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s1.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>
                {t.rich('terms.sections.s1.p1', {
                  privacy: (chunks) => (
                    <Link href="/privacy" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </Link>
                  )
                })}
              </p>
              <p>{t('terms.sections.s1.p2')}</p>
              <p>{t('terms.sections.s1.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s2.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s2.intro')}</p>
              <ul className="border-cg-bg-100 space-y-2 border-l pl-4">
                {S2_ITEMS.map((key) => (
                  <li key={key}>
                    {t.rich(key, {
                      b: (chunks) => (
                        <span className="text-cg-neutral-100 font-medium">
                          {chunks}
                        </span>
                      )
                    })}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s3.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s3.intro')}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-2">
                {S3_ITEMS.map((key) => (
                  <li key={key}>{t(key)}</li>
                ))}
              </ul>
              <p>
                {t.rich('terms.sections.s3.outro', {
                  pricing: (chunks) => (
                    <Link href="/#pricing" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </Link>
                  )
                })}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s4.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s4.p1')}</p>
              <p>{t('terms.sections.s4.p2')}</p>
              <p>
                {t.rich('terms.sections.s4.p3', {
                  email: 'rcborges98@gmail.com',
                  mail: (chunks) => (
                    <a href="mailto:rcborges98@gmail.com" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </a>
                  )
                })}
              </p>
              <p>{t('terms.sections.s4.p4')}</p>
              <p>{t('terms.sections.s4.p5')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s5.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>
                {t.rich('terms.sections.s5.p1', {
                  pricing: (chunks) => (
                    <Link href="/#pricing" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </Link>
                  )
                })}
              </p>
              <p>{t('terms.sections.s5.p2')}</p>
              <p>{t('terms.sections.s5.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s6.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>
                {t.rich('terms.sections.s6.p1', {
                  b: (chunks) => (
                    <span className="text-cg-neutral-100 font-medium">
                      {chunks}
                    </span>
                  )
                })}
              </p>
              <p>
                {t.rich('terms.sections.s6.p2', {
                  email: 'rcborges98@gmail.com',
                  mail: (chunks) => (
                    <a href="mailto:rcborges98@gmail.com" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </a>
                  )
                })}
              </p>
              <p>{t('terms.sections.s6.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s7.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s7.p1')}</p>
              <p>
                {t.rich('terms.sections.s7.p2', {
                  b: (chunks) => (
                    <span className="text-cg-neutral-100 font-medium">
                      {chunks}
                    </span>
                  )
                })}
              </p>
              <ul className="border-cg-bg-100 space-y-2 border-l pl-4">
                {S7_ITEMS.map((key) => (
                  <li key={key}>{t(key)}</li>
                ))}
              </ul>
              <p>{t('terms.sections.s7.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s8.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s8.p1')}</p>
              <p>{t('terms.sections.s8.p2')}</p>
              <p>{t('terms.sections.s8.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s9.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s9.p1')}</p>
              <p>{t('terms.sections.s9.p2')}</p>
              <p>{t('terms.sections.s9.p3')}</p>
              <p>{t('terms.sections.s9.p4')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s10.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>
                {t.rich('terms.sections.s10.p', {
                  privacy: (chunks) => (
                    <Link href="/privacy" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </Link>
                  )
                })}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s11.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s11.p1')}</p>
              <p>{t('terms.sections.s11.p2')}</p>
              <p>{t('terms.sections.s11.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s12.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s12.p1')}</p>
              <p>{t('terms.sections.s12.p2')}</p>
              <ul className="list-inside list-disc space-y-1.5 pl-2">
                {S12_ITEMS.map((key) => (
                  <li key={key}>{t(key)}</li>
                ))}
              </ul>
              <p>{t('terms.sections.s12.p3')}</p>
              <p>{t('terms.sections.s12.p4')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s13.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s13.p')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s14.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s14.p1')}</p>
              <p>{t('terms.sections.s14.p2')}</p>
              <p>{t('terms.sections.s14.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s15.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>
                {t.rich('terms.sections.s15.p1', {
                  email: 'rcborges98@gmail.com',
                  mail: (chunks) => (
                    <a href="mailto:rcborges98@gmail.com" className={MAIL_LINK_CLASS}>
                      {chunks}
                    </a>
                  )
                })}
              </p>
              <p>{t('terms.sections.s15.p2')}</p>
              <p>{t('terms.sections.s15.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s16.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s16.p1')}</p>
              <p>{t('terms.sections.s16.p2')}</p>
              <p>{t('terms.sections.s16.p3')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s17.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s17.p1')}</p>
              <p>{t('terms.sections.s17.p2')}</p>
              <p>{t('terms.sections.s17.p3')}</p>
              <p>{t('terms.sections.s17.p4')}</p>
            </div>
          </section>

          <section>
            <h2 className="text-cg-neutral-100 mb-4 text-lg font-semibold">
              {t('terms.sections.s18.title')}
            </h2>
            <div className="text-cg-neutral-300 space-y-3 text-sm leading-relaxed">
              <p>{t('terms.sections.s18.intro')}</p>
              <ul className="border-cg-bg-100 space-y-1.5 border-l pl-4">
                <li>
                  <span className="text-cg-neutral-100 font-medium">
                    {t('terms.sections.s18.emailLabel')}
                  </span>{' '}
                  <a
                    href="mailto:rcborges98@gmail.com"
                    className="text-cg-indigo-300 hover:text-cg-indigo-200 underline underline-offset-2 transition-colors"
                  >
                    rcborges98@gmail.com
                  </a>
                </li>
              </ul>
            </div>
          </section>
        </div>

        <div className="border-cg-bg-100 mt-16 border-t pt-8">
          <p className="text-cg-neutral-600 text-xs">
            {t('terms.footer', { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>

      <LandingFooter />
    </main>
  )
}
