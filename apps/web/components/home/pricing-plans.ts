export type PricingPlan = {
  variant: 'free' | 'starter' | 'enterprise'
  name: string
  tagline: string
  price: string
  features: string[]
}

export function getPricingPlans(earlyAccess: boolean): PricingPlan[] {
  return [
    {
      variant: 'free',
      name: 'Free',
      tagline: 'For solo developers. Start today.',
      price: '$0 forever',
      features: [
        '1 project · 50 flags per project',
        '1 member (solo)',
        'Boolean flags + Rollout %',
        '3 environments',
        '7-day audit history',
        'SSE real-time updates'
      ]
    },
    {
      variant: 'starter',
      name: 'Starter',
      tagline: earlyAccess
        ? 'Your free org, with Starter limits.'
        : 'For growing teams.',
      price: earlyAccess ? 'Free in early access' : 'Coming soon',
      features: [
        '10 projects · 100 flags per project',
        'Up to 10 members',
        'Webhooks',
        '6-month audit history',
        'Priority support',
        'SSE real-time updates'
      ]
    },
    {
      variant: 'enterprise',
      name: 'Enterprise',
      tagline: 'For teams that need full control.',
      price: 'Premium · with billing',
      features: [
        'Unlimited projects · unlimited flags',
        'Unlimited members',
        'Auto-rollout + Schedule',
        '1-year audit history + CSV',
        'Webhooks',
        '24/7 priority support'
      ]
    }
  ]
}