'use client'

import { Modal } from '@/components/ui/modal'
import { PLAN_LABELS, type Plan } from '@/shared/billing/plans'

type UpgradeModalProps = {
  open: boolean
  onClose: () => void
  plan: Plan
  featureLabel: string
  description?: string
}

export function UpgradeModal({
  open,
  onClose,
  plan,
  featureLabel,
  description
}: UpgradeModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Upgrade plan">
      <div className="border-cg-bg-100 border-b px-6 pt-6 pb-4">
        <div className="flex items-start gap-3">
          <div className="border-cg-indigo-600 bg-cg-indigo-800 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
            <span className="text-[15px]">💎</span>
          </div>
          <div>
            <h3 className="mb-1 text-[15px] font-bold text-white">
              You&apos;ve reached your {PLAN_LABELS[plan]} limit
            </h3>
            <p className="text-cg-neutral-300 text-[12px] leading-5">
              {description ??
                `The ${PLAN_LABELS[plan]} plan allows a limited amount of ${featureLabel} per organization. Upgrade to unlock more.`}
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <div className="border-cg-indigo-800 bg-cg-indigo-950 text-cg-indigo-200 rounded-lg border px-3 py-2 font-sans text-[11px]">
          Starter unlocks 10 projects, 100 flags and up to 10 members per org.
          Enterprise removes the limits entirely.
        </div>
      </div>

      <div className="flex gap-2 px-6 pb-6">
        <button
          type="button"
          className="bg-cg-indigo-300 hover:bg-cg-indigo-400 flex-1 rounded-lg py-2.5 text-[12px] font-semibold text-white transition-colors"
          onClick={onClose}
        >
          Upgrade (coming soon)
        </button>
        <button
          type="button"
          className="border-cg-bg-100 bg-cg-bg-100 text-cg-neutral-300 flex-1 rounded-lg border py-2.5 text-[12px] transition-colors hover:text-white"
          onClick={onClose}
        >
          Not now
        </button>
      </div>
    </Modal>
  )
}

export default UpgradeModal