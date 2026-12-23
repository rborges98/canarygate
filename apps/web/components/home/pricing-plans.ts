import type { _Translator, Messages } from 'next-intl'

export type PricingPlan = {
  variant: 'free' | 'starter' | 'pro' | 'enterprise'
  name: string
  tagline: string
  price: string
  features: string[]
}

type HomeTranslator = _Translator<Messages, 'home'>

export function getPricingPlans(
  earlyAccess: boolean,
  t: HomeTranslator
): PricingPlan[] {
  return [
    {
      variant: 'free',
      name: 'Free',
      tagline: t('pricing.plans.free.tagline'),
      price: t('pricing.plans.free.price'),
      features: [
        t('pricing.plans.free.features.0'),
        t('pricing.plans.free.features.1'),
        t('pricing.plans.free.features.2'),
        t('pricing.plans.free.features.3'),
        t('pricing.plans.free.features.4'),
        t('pricing.plans.free.features.5')
      ]
    },
    {
      variant: 'starter',
      name: 'Starter',
      tagline: earlyAccess
        ? t('pricing.plans.starter.taglineEarlyAccess')
        : t('pricing.plans.starter.taglineDefault'),
      price: earlyAccess
        ? t('pricing.plans.starter.priceEarlyAccess')
        : t('pricing.plans.starter.priceDefault'),
      features: [
        t('pricing.plans.starter.features.0'),
        t('pricing.plans.starter.features.1'),
        t('pricing.plans.starter.features.2'),
        t('pricing.plans.starter.features.3'),
        t('pricing.plans.starter.features.4'),
        t('pricing.plans.starter.features.5')
      ]
    },
    {
      variant: 'pro',
      name: 'Pro',
      tagline: t('pricing.plans.pro.tagline'),
      price: earlyAccess
        ? t('pricing.plans.pro.priceEarlyAccess')
        : t('pricing.plans.pro.price'),
      features: [
        t('pricing.plans.pro.features.0'),
        t('pricing.plans.pro.features.1'),
        t('pricing.plans.pro.features.2'),
        t('pricing.plans.pro.features.3'),
        t('pricing.plans.pro.features.4'),
        t('pricing.plans.pro.features.5')
      ]
    },
    {
      variant: 'enterprise',
      name: 'Enterprise',
      tagline: t('pricing.plans.enterprise.tagline'),
      price: earlyAccess
        ? t('pricing.plans.enterprise.priceEarlyAccess')
        : t('pricing.plans.enterprise.price'),
      features: [
        t('pricing.plans.enterprise.features.0'),
        t('pricing.plans.enterprise.features.1'),
        t('pricing.plans.enterprise.features.2'),
        t('pricing.plans.enterprise.features.3'),
        t('pricing.plans.enterprise.features.4'),
        t('pricing.plans.enterprise.features.5')
      ]
    }
  ]
}
