'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/utils'
import { UpgradeModal } from './upgrade-modal'
import type { Plan } from '@/shared/billing/plans'

type LockedFeatureCardProps = {
  title: string
  description: string
  plan: Plan
  featureLabel: string
  className?: string
}

export function LockedFeatureCard({
  title,
  description,
  plan,
  featureLabel,
  className
}: LockedFeatureCardProps) {
  const t = useTranslations('billing')
  const [showUpgrade, setShowUpgrade] = useState(false)

  return (
    <>
      <div
        className={cn(
          'border-cg-bg-100 flex flex-col justify-between gap-3 rounded-xl border p-4',
          className
        )}
      >
        <div>
          <div className="mb-1 flex items-center gap-2">
            <p className="text-cg-neutral-300 text-[13px] font-semibold">
              {title}
            </p>
            <span className="border-cg-indigo-800 bg-cg-indigo-950 text-cg-indigo-200 rounded border px-1.5 py-0.5 text-[10px] font-semibold">
              {t('upgrade.lockedBadge')}
            </span>
          </div>
          <p className="text-cg-neutral-400 text-[11px] leading-5">
            {description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUpgrade(true)}
          className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-300 hover:border-cg-indigo-600 hover:text-white w-fit rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors"
        >
          {t('upgrade.featureLockCta')}
        </button>
      </div>

      <UpgradeModal
        open={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        plan={plan}
        featureLabel={featureLabel}
        title={t('upgrade.featureLockTitle')}
        description={description}
      />
    </>
  )
}

export default LockedFeatureCard
