'use client'

import { Link } from '@/i18n/navigation'
import { useState } from 'react'
import { UpgradeModal } from './upgrade-modal'
import type { Plan } from '@/shared/billing/plans'

type PlanGatedLinkProps = {
  href: string
  blocked: boolean
  plan: Plan
  featureLabel: string
  description?: string
  className?: string
  children: React.ReactNode
}

export function PlanGatedLink({
  href,
  blocked,
  plan,
  featureLabel,
  description,
  className,
  children
}: PlanGatedLinkProps) {
  const [showUpgrade, setShowUpgrade] = useState(false)

  if (!blocked) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowUpgrade(true)}
        className={className}
      >
        {children}
      </button>
      <UpgradeModal
        open={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        plan={plan}
        featureLabel={featureLabel}
        description={description}
      />
    </>
  )
}