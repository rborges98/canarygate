'use client'

import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/utils'
import { TiltCard } from '@/components/ui/tilt-card'
import type { PricingPlan } from './pricing-plans'

type PricingCardProps = {
  plan: PricingPlan
  index: number
  className?: string
  contentClassName?: string
  priceSlot?: React.ReactNode
}

const cardMotion = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' }
}

export function PricingCard({
  plan,
  index,
  className,
  contentClassName,
  priceSlot
}: PricingCardProps) {
  const t = useTranslations('home')
  const isHighlighted =
    plan.variant === 'starter' || plan.variant === 'pro'
  const isEnterprise = plan.variant === 'enterprise'

  const header = (
    <div className="flex items-center justify-between gap-2">
      <h3
        className={cn(
          'bg-linear-to-r bg-clip-text text-lg font-bold tracking-tight text-transparent',
          isEnterprise
            ? 'from-cg-yellow-100 via-white to-cg-indigo-200'
            : isHighlighted
              ? 'from-cg-indigo-100 to-cg-indigo-300'
              : 'from-cg-neutral-100 to-cg-neutral-400'
        )}
      >
        {plan.name}
      </h3>
      {isEnterprise && (
        <span className="border-cg-yellow-300/30 bg-cg-yellow-300/10 text-cg-yellow-200 flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
          <span className="bg-cg-yellow-300 h-1 w-1 rounded-full" />
          {t('pricing.comingSoon')}
        </span>
      )}
    </div>
  )

  const meta = (
    <div className="flex flex-col gap-2">
      <p className="text-cg-neutral-400 text-xs leading-relaxed">
        {plan.tagline}
      </p>
      <span
        className={cn(
          'mt-1 text-sm font-semibold',
          isEnterprise
            ? 'text-cg-yellow-100'
            : isHighlighted
              ? 'text-cg-indigo-300'
              : 'text-cg-neutral-100'
        )}
      >
        {priceSlot ?? plan.price}
      </span>
    </div>
  )

  const featuresList = (
    <ul
      className={cn(
        'flex flex-col gap-2.5 border-t pt-4 text-sm',
        isEnterprise ? 'border-white/10' : 'border-cg-bg-100'
      )}
    >
      {plan.features.map((feature) => (
        <li
          key={feature}
          className={cn(
            'flex items-start gap-2.5',
            isEnterprise ? 'text-cg-neutral-100' : 'text-cg-neutral-300'
          )}
        >
          <span
            className={cn(
              'mt-0.5 shrink-0 text-xs',
              isEnterprise ? 'text-cg-yellow-200' : 'text-cg-green-100'
            )}
          >
            ✓
          </span>
          {feature}
        </li>
      ))}
    </ul>
  )

  const card = (
    <motion.div
      key={plan.variant}
      className={cn(
        'flex h-full flex-col gap-5 p-5 sm:p-6',
        isEnterprise && 'relative',
        contentClassName
      )}
      {...cardMotion}
      transition={{ type: 'spring', stiffness: 75, damping: 17, delay: 0.1 * index }}
    >
      {header}

      {isEnterprise ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none opacity-70 select-none blur-[6px]"
          >
            <div className="flex flex-col gap-4">{meta}</div>
            <div className="mt-5">{featuresList}</div>
          </div>
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="border-cg-yellow-300/25 bg-cg-yellow-300/10 flex h-20 w-20 items-center justify-center rounded-2xl border shadow-[0_0_44px_rgba(234,179,8,0.18)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#eab308"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-11 w-11"
              >
                <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
                <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
              </svg>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-5">
          {meta}
          {featuresList}
        </div>
      )}
    </motion.div>
  )

  const outer = isEnterprise ? (
    <div
      className={cn(
        'rounded-2xl bg-linear-to-br from-cg-indigo-300 via-cg-indigo-500 to-cg-yellow-300/70 p-px shadow-[0_8px_40px_rgba(99,102,241,0.18)]',
        className
      )}
    >
      <div className="bg-[#0b0b0f] relative h-full rounded-[15px]">{card}</div>
    </div>
  ) : (
    <div
      className={cn(
        'h-full rounded-2xl border',
        isHighlighted
          ? 'border-cg-indigo-600/50 bg-linear-to-b from-cg-indigo-950/50 to-transparent'
          : 'bg-cg-bg-100 border-cg-bg-100',
        className
      )}
    >
      {card}
    </div>
  )

  return <TiltCard className="h-full">{outer}</TiltCard>
}

export default PricingCard