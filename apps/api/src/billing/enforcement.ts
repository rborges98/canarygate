import { and, count, eq, gt } from 'drizzle-orm'
import type { FastifyBaseLogger } from 'fastify'
import { db } from '@canarygate/database/client'
import {
  flags,
  invites,
  orgs,
  orgMembers,
  projects
} from '@canarygate/database/schema'
import { getPlanLimits, planForOrg, type Plan } from './plans.ts'

type EnforcementResult =
  | { ok: true; plan: Plan }
  | { ok: false; message: string }

type FailResult = Extract<EnforcementResult, { ok: false }>

function block(message: string): FailResult {
  return { ok: false, message }
}

async function loadOrgPlanState(
  orgId: string
): Promise<{ plan: Plan; earlyAccess: boolean }> {
  const [org] = await db
    .select({ plan: orgs.plan, earlyAccess: orgs.earlyAccess })
    .from(orgs)
    .where(eq(orgs.id, orgId))
    .limit(1)

  return { plan: planForOrg(org), earlyAccess: Boolean(org?.earlyAccess) }
}

async function loadOrgPlan(orgId: string): Promise<Plan> {
  return (await loadOrgPlanState(orgId)).plan
}

async function memberSlotsUsed(
  orgId: string,
  log?: FastifyBaseLogger
): Promise<number> {
  try {
    const [membersResult] = await db
      .select({ total: count() })
      .from(orgMembers)
      .where(eq(orgMembers.orgId, orgId))

    const [pendingResult] = await db
      .select({ total: count() })
      .from(invites)
      .where(
        and(
          eq(invites.orgId, orgId),
          eq(invites.status, 'PENDING'),
          gt(invites.expiresAt, new Date())
        )
      )

    return (membersResult?.total ?? 0) + (pendingResult?.total ?? 0)
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.memberSlotsUsed',
        orgId
      },
      'Failed in billing.enforcement.memberSlotsUsed'
    )
    throw error
  }
}

export async function assertOrgCreationAllowed(
  userId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const [owned] = await db
      .select({ total: count() })
      .from(orgMembers)
      .where(
        and(eq(orgMembers.userId, userId), eq(orgMembers.role, 'OWNER'))
      )

    const total = owned?.total ?? 0
    if (total >= 1) {
      const [soloFree] = await db
        .select({ total: count() })
        .from(orgMembers)
        .innerJoin(orgs, eq(orgMembers.orgId, orgs.id))
        .where(
          and(
            eq(orgMembers.userId, userId),
            eq(orgMembers.role, 'OWNER'),
            eq(orgs.plan, 'free')
          )
        )
      const freeOwned = soloFree?.total ?? 0
      if (freeOwned >= getPlanLimits('free').maxOwnedFreeOrgs) {
        return block(
          `You can only own 1 free org. Create a paid (Starter/Pro/Enterprise) org to exceed this limit.`
        )
      }
    }

    return { ok: true, plan: 'free' }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertOrgCreationAllowed',
        userId
      },
      'Failed in billing.enforcement.assertOrgCreationAllowed'
    )
    throw error
  }
}

export async function assertProjectCreationAllowed(
  orgId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const plan = await loadOrgPlan(orgId)
    const limits = getPlanLimits(plan)

    const [countResult] = await db
      .select({ total: count() })
      .from(projects)
      .where(eq(projects.orgId, orgId))

    const total = countResult?.total ?? 0
    if (total >= limits.maxProjectsPerOrg) {
      return block(
        `Your ${limits.name} plan allows up to ${limits.maxProjectsPerOrg} project${limits.maxProjectsPerOrg === 1 ? '' : 's'} per org. You reached the limit in this org.`
      )
    }

    return { ok: true, plan }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertProjectCreationAllowed',
        orgId
      },
      'Failed in billing.enforcement.assertProjectCreationAllowed'
    )
    throw error
  }
}

export async function assertFlagCreationAllowed(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const plan = await loadOrgPlan(orgId)
    const limits = getPlanLimits(plan)

    const [countResult] = await db
      .select({ total: count() })
      .from(flags)
      .where(eq(flags.projectId, projectId))

    const total = countResult?.total ?? 0
    if (total >= limits.maxFlagsPerProject) {
      return block(
        `Your ${limits.name} plan allows up to ${limits.maxFlagsPerProject} flags per project. You reached the limit in this project.`
      )
    }

    return { ok: true, plan }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertFlagCreationAllowed',
        orgId,
        projectId
      },
      'Failed in billing.enforcement.assertFlagCreationAllowed'
    )
    throw error
  }
}

export async function assertMemberInviteAllowed(
  orgId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const plan = await loadOrgPlan(orgId)
    const limits = getPlanLimits(plan)

    const used = await memberSlotsUsed(orgId, log)
    if (used >= limits.maxMembersPerOrg) {
      return block(
        `Your ${limits.name} plan allows up to ${limits.maxMembersPerOrg} member${limits.maxMembersPerOrg === 1 ? '' : 's'} per org. You reached the limit in this org.`
      )
    }

    return { ok: true, plan }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertMemberInviteAllowed',
        orgId
      },
      'Failed in billing.enforcement.assertMemberInviteAllowed'
    )
    throw error
  }
}

export async function assertMemberAcceptAllowed(
  orgId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const plan = await loadOrgPlan(orgId)
    const limits = getPlanLimits(plan)

    const used = await memberSlotsUsed(orgId, log)
    if (used > limits.maxMembersPerOrg) {
      return block(
        `Your ${limits.name} plan allows up to ${limits.maxMembersPerOrg} member${limits.maxMembersPerOrg === 1 ? '' : 's'} per org. You reached the limit in this org.`
      )
    }

    return { ok: true, plan }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertMemberAcceptAllowed',
        orgId
      },
      'Failed in billing.enforcement.assertMemberAcceptAllowed'
    )
    throw error
  }
}

export async function assertWebhookAllowed(
  orgId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const plan = await loadOrgPlan(orgId)
    if (plan === 'free') {
      return block(
        'Webhooks are available on Starter, Pro and Enterprise plans. Upgrade your plan to configure webhooks.'
      )
    }

    return { ok: true, plan }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertWebhookAllowed',
        orgId
      },
      'Failed in billing.enforcement.assertWebhookAllowed'
    )
    throw error
  }
}

export async function assertAdvancedRolloutAllowed(
  orgId: string,
  log?: FastifyBaseLogger
): Promise<EnforcementResult> {
  try {
    const { plan, earlyAccess } = await loadOrgPlanState(orgId)
    const canUseAdvancedRollout =
      earlyAccess || plan === 'pro' || plan === 'enterprise'
    if (!canUseAdvancedRollout) {
      return block(
        'Scheduling and auto-rollout are available on Pro and Enterprise plans. Upgrade your plan to use this feature.'
      )
    }

    return { ok: true, plan }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'billing.enforcement.assertAdvancedRolloutAllowed',
        orgId
      },
      'Failed in billing.enforcement.assertAdvancedRolloutAllowed'
    )
    throw error
  }
}