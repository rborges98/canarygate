'use client'

import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'

const STEPS = [
  {
    number: '01',
    titleKey: 'steps.items.installSdk.title',
    descriptionKey: 'steps.items.installSdk.description'
  },
  {
    number: '02',
    titleKey: 'steps.items.createFlags.title',
    descriptionKey: 'steps.items.createFlags.description'
  },
  {
    number: '03',
    titleKey: 'steps.items.controlRealtime.title',
    descriptionKey: 'steps.items.controlRealtime.description'
  }
] as const

type Step = (typeof STEPS)[number]

type StepCardProps = {
  step: Step
  index: number
  isLast: boolean
}

function StepCard({ step, index, isLast }: StepCardProps) {
  const t = useTranslations('home')

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 75, damping: 17, delay: index * 0.12 }}
      className="relative flex flex-col gap-4"
    >
      {!isLast && (
        <div className="from-cg-bg-100 absolute top-9 left-full hidden h-px w-full -translate-y-1/2 bg-linear-to-r to-transparent md:block" />
      )}

      <span
        aria-hidden
        className="text-cg-indigo-300 select-none font-mono text-7xl leading-none font-bold"
      >
        {step.number}
      </span>

      <div className="flex flex-col gap-2">
        <h3 className="text-cg-neutral-100 text-base font-semibold">
          {t(step.titleKey)}
        </h3>
        <p className="text-cg-neutral-300 text-sm leading-relaxed">
          {t(step.descriptionKey)}
        </p>
      </div>
    </motion.div>
  )
}

export function V2Steps() {
  const t = useTranslations('home')

  return (
    <section
      id="how-it-works"
      className="border-cg-bg-100 border-t py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="mb-12 flex flex-col gap-3"
        >
          <h2 className="text-cg-neutral-100 text-3xl font-semibold sm:text-4xl">
            {t('steps.heading')}
          </h2>
          <p className="text-cg-neutral-300 text-base">
            {t('steps.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <StepCard
              key={step.number}
              step={step}
              index={i}
              isLast={i === STEPS.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
