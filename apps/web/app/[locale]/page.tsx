import { getTranslations } from 'next-intl/server'
import { Nav } from '@/components/branding/nav'
import { getSession } from '@/shared/auth'
import { LandingFooter } from '@/components/home/footer'
import { V2Hero } from '@/components/home/hero'
import { V2InteractiveTabs } from '@/components/home/interactive-tabs'
import { V2Steps } from '@/components/home/steps'
import { V2Pricing } from '@/components/home/pricing'
import { Reveal } from '@/components/home/reveal'
import { EARLY_ACCESS_ACTIVE } from '@/shared/early-access'

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
const earlyAccess = EARLY_ACCESS_ACTIVE

type FaqItem = {
  question: string
  answer: string
}

export default async function HomePage() {
  const [session, t] = await Promise.all([
    getSession(),
    getTranslations('home')
  ])

  const siteDescription = t('meta.description')

  const faqItems: FaqItem[] = [
    {
      question: t('faq.items.whatIsFeatureFlag.question'),
      answer: t('faq.items.whatIsFeatureFlag.answer')
    },
    {
      question: t('faq.items.howItWorks.question'),
      answer: t('faq.items.howItWorks.answer')
    },
    {
      question: t('faq.items.gradualRollout.question'),
      answer: t('faq.items.gradualRollout.answer')
    },
    {
      question: t('faq.items.cost.question'),
      answer: earlyAccess
        ? t('faq.items.cost.answerEarlyAccess')
        : t('faq.items.cost.answerDefault')
    }
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'CanaryGate',
        url: appUrl,
        logo: `${appUrl}/icon`,
        sameAs: []
      },
      {
        '@type': 'WebSite',
        name: 'CanaryGate',
        url: appUrl
      },
      {
        '@type': 'SoftwareApplication',
        name: 'CanaryGate',
        url: appUrl,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web',
        description: siteDescription
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      }
    ]
  }

  return (
    <main className="bg-background text-cg-neutral-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c')
        }}
      />
      <Nav user={session?.user ?? null} />

      <V2Hero />

      <div className="border-cg-bg-100 border-y">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
            {(
              [
                { value: '< 100ms', labelKey: 'stats.propagation' },
                { value: '1 click', labelKey: 'stats.rollback' },
                { value: '0 deploys', labelKey: 'stats.changeFlags' },
                { value: '100%', labelKey: 'stats.openSource' }
              ] as const
            ).map((stat, i) => (
              <Reveal key={stat.labelKey} delay={i * 0.08} y={20} blur={4}>
                <div className="flex flex-col items-center gap-0.5 text-center">
                  <span className="text-cg-neutral-100 font-mono text-xl font-bold sm:text-2xl">
                    {stat.value}
                  </span>
                  <span className="text-cg-neutral-500 text-xs">
                    {t(stat.labelKey)}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      <V2InteractiveTabs />

      <V2Steps />

      <V2Pricing earlyAccess={earlyAccess} />

      <section className="border-cg-bg-100 border-t py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-8">
          <Reveal y={32} blur={8}>
            <h2 className="text-cg-neutral-100 mb-10 text-center text-3xl font-semibold sm:text-4xl">
              {t('faq.heading')}
            </h2>
          </Reveal>
          <div className="space-y-3">
            {faqItems.map((item, i) => (
              <Reveal key={item.question} delay={i * 0.06} y={18} blur={4}>
                <details className="border-cg-bg-100 bg-cg-bg-100/40 group rounded-lg border">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
                    <h3 className="text-cg-neutral-100 text-base font-semibold">
                      {item.question}
                    </h3>
                    <span
                      aria-hidden
                      className="text-cg-indigo-300 shrink-0 font-mono text-lg font-semibold transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="text-cg-neutral-300 px-5 pb-5 text-sm leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <LandingFooter />
    </main>
  )
}
