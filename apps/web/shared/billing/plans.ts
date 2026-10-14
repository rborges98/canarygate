export type Plan = 'free' | 'starter' | 'enterprise'

export type PlanLimits = {
  maxProjectsPerOrg: number
  maxFlagsPerProject: number
  maxMembersPerOrg: number
  historyRetentionDays: number
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    maxProjectsPerOrg: 1,
    maxFlagsPerProject: 50,
    maxMembersPerOrg: 1,
    historyRetentionDays: 7
  },
  starter: {
    maxProjectsPerOrg: 10,
    maxFlagsPerProject: 100,
    maxMembersPerOrg: 10,
    historyRetentionDays: 180
  },
  enterprise: {
    maxProjectsPerOrg: Number.MAX_SAFE_INTEGER,
    maxFlagsPerProject: Number.MAX_SAFE_INTEGER,
    maxMembersPerOrg: Number.MAX_SAFE_INTEGER,
    historyRetentionDays: 365
  }
}

export const PLAN_LABELS: Record<Plan, string> = {
  free: 'Free',
  starter: 'Starter',
  enterprise: 'Enterprise'
}

export function planForOrg(org: {
  plan?: string | null
  earlyAccess?: boolean | null
}): Plan {
  if (org.plan === 'starter' || org.plan === 'enterprise') {
    return org.plan
  }
  if (org.earlyAccess) {
    return 'starter'
  }
  return 'free'
}