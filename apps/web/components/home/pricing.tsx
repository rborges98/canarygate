'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ShimmerBadge } from '@/components/ui/shimmer-badge'
import { getPricingPlans } from './pricing-plans'
import { PricingCard } from './pricing-card'

type V2PricingProps = {
  earlyAccess: boolean
}

export function V2Pricing({ earlyAccess }: V2PricingProps) {
  const plans = getPricingPlans(earlyAccess)
  return (
    <section className="border-cg-bg-100 border-t py-16 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="mb-12 flex flex-col gap-3"
        >
          <h2 className="text-cg-neutral-100 text-3xl font-semibold sm:text-4xl">
            Your next deploy can be your safest one.
          </h2>
          <p className="text-cg-neutral-300 text-base">
            {earlyAccess
              ? 'Plans are per organization: your first organization is free, and you can join as many others as you want. If you\u2019re in early access, your free organization is upgraded to Starter plan limits at no cost — Enterprise is the only paid plan. No credit card, no per-seat math.'
              : 'Plans are per organization: your first organization is free, and you can join as many others as you want. Pricing is still being finalized — what you see today are the limits each plan includes.'}
          </p>
        </motion.div>

        <div className="relative">
          {earlyAccess && (
            <div className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 sm:-top-5">
              <ShimmerBadge
                label="🚀 Early access · Starter limits, free"
                shortLabel="🚀 Early access"
              />
            </div>
          )}

          <div className="grid grid-cols-1 items-stretch gap-4 pt-10 sm:grid-cols-2 sm:pt-0 lg:grid-cols-3">
            {plans.map((plan, i) => (
              <PricingCard key={plan.name} plan={plan} index={i} />
            ))}
          </div>
        </div>

        <motion.div
          className="border-cg-bg-100 mt-12 flex flex-col gap-4 border-t pt-8"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 80, damping: 17 }}
        >
          <h3 className="text-cg-neutral-100 text-2xl font-bold sm:text-3xl">
            {earlyAccess
              ? 'Try everything. Tell us what you\u2019d pay for.'
              : 'Plans are per organization.'}
          </h3>
          <p className="text-cg-neutral-400 leading-relaxed">
            {earlyAccess
              ? 'In early access, your free organization already has the Starter limits — every feature unlocked, no card required. Enterprise is next, and it ships with billing. Your first organization is free, and you can be invited to as many others as you want.'
              : 'Your first organization is free for solo use, and you can be invited to as many others as you want. Starter and Enterprise cover what teams get next — pricing lands once billing ships.'}
          </p>
          <Link
            href="/login"
            className="bg-cg-indigo-400 hover:bg-cg-indigo-300 inline-flex items-center self-start rounded-lg px-6 py-3 text-sm font-semibold text-white transition-colors"
          >
            Get started free →
          </Link>
          <p className="text-cg-neutral-500 text-sm">
            No credit card. No contracts. Your account is your email.
          </p>
        </motion.div>
      </div>
    </section>
  )
}