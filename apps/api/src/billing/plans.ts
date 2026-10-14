export type Plan = 'free' | 'starter' | 'enterprise'

export type PlanLimits = {
  name: 'Free' | 'Starter' | 'Enterprise'
  maxOwnedFreeOrgs: number
  maxProjectsPerOrg: number
  maxFlagsPerProject: number
  maxMembersPerOrg: number
  historyRetentionDays: number
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    name: 'Free',
    maxOwnedFreeOrgs: 1,
    maxProjectsPerOrg: 1,
    maxFlagsPerProject: 50,
    maxMembersPerOrg: 1,
    historyRetentionDays: 7
  },
  starter: {
    name: 'Starter',
    maxOwnedFreeOrgs: 1,
    maxProjectsPerOrg: 10,
    maxFlagsPerProject: 100,
    maxMembersPerOrg: 10,
    historyRetentionDays: 180
  },
  enterprise: {
    name: 'Enterprise',
    maxOwnedFreeOrgs: Number.MAX_SAFE_INTEGER,
    maxProjectsPerOrg: Number.MAX_SAFE_INTEGER,
    maxFlagsPerProject: Number.MAX_SAFE_INTEGER,
    maxMembersPerOrg: Number.MAX_SAFE_INTEGER,
    historyRetentionDays: 365
  }
}

export function getPlanLimits(plan: string | null | undefined): PlanLimits {
  if (plan === 'starter' || plan === 'enterprise') {
    return PLAN_LIMITS[plan]
  }
  return PLAN_LIMITS.free
}

export function planForOrg(org: {
  plan: string | null | undefined
  earlyAccess: boolean | null | undefined
}): Plan {
  if (org.plan === 'starter' || org.plan === 'enterprise') {
    return org.plan
  }
  if (org.earlyAccess) {
    return 'starter'
  }
  return 'free'
}