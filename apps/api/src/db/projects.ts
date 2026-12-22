import { createHash, randomBytes } from 'node:crypto'
import { and, count, eq, inArray, or } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import { db } from '@canarygate/database/client'
import { projects, flags, projectMembers } from '@canarygate/database/schema'
import type { FastifyBaseLogger } from 'fastify'

function generateApiKey() {
  return `cg_live_${crypto.randomUUID().replace(/-/g, '')}`
}

function generatePublicKey() {
  return `cg_pub_${crypto.randomUUID().replace(/-/g, '')}`
}

export function hashApiKey(apiKey: string) {
  return createHash('sha256').update(apiKey).digest('hex')
}

const projectSafeColumns = {
  id: true,
  orgId: true,
  name: true,
  slug: true,
  active: true,
  createdAt: true,
  updatedAt: true
} as const

const projectSafeReturning = {
  id: projects.id,
  orgId: projects.orgId,
  name: projects.name,
  slug: projects.slug,
  active: projects.active,
  createdAt: projects.createdAt,
  updatedAt: projects.updatedAt
}

export async function findProjectByApiKey(
  apiKey: string,
  log?: FastifyBaseLogger
) {
  try {
    return (
      (await db.query.projects.findFirst({
        where: eq(projects.apiKey, hashApiKey(apiKey))
      })) ?? null
    )
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.findProjectByApiKey' },
      'Failed in db.projects.findProjectByApiKey'
    )
    throw error
  }
}

export async function findProjectByPublicKey(
  publicKey: string,
  log?: FastifyBaseLogger
) {
  try {
    return (
      (await db.query.projects.findFirst({
        where: eq(projects.publicKey, publicKey)
      })) ?? null
    )
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.findProjectByPublicKey' },
      'Failed in db.projects.findProjectByPublicKey'
    )
    throw error
  }
}

export async function findProjectBySdkKey(
  sdkKey: string,
  log?: FastifyBaseLogger
) {
  const byPublicKey = await findProjectByPublicKey(sdkKey, log)
  if (byPublicKey) {
    return byPublicKey
  }

  return findProjectByApiKey(sdkKey, log)
}

export async function listProjectsByOrg(
  orgId: string,
  orgMemberId?: string,
  options: { page?: number; pageSize?: number } = {},
  log?: FastifyBaseLogger
) {
  try {
    const page = options.page ?? 1
    const pageSize = options.pageSize ?? 50
    const offset = (page - 1) * pageSize

    let where: SQL | undefined
    let adminProjectIds = new Set<string>()

    if (orgMemberId) {
      const accessRows = await db.query.projectMembers.findMany({
        where: eq(projectMembers.orgMemberId, orgMemberId),
        columns: { projectId: true, role: true }
      })
      const accessibleIds = accessRows.map((r) => r.projectId)
      if (accessibleIds.length === 0) {
        return { items: [], total: 0 }
      }

      adminProjectIds = new Set(
        accessRows
          .filter((row) => row.role === 'ADMIN')
          .map((row) => row.projectId)
      )

      const activeFilter =
        adminProjectIds.size > 0
          ? or(
              eq(projects.active, true),
              inArray(projects.id, [...adminProjectIds])
            )
          : eq(projects.active, true)

      where = and(
        eq(projects.orgId, orgId),
        inArray(projects.id, accessibleIds),
        activeFilter
      )
    } else {
      where = eq(projects.orgId, orgId)
    }

    const [projs, totalResult] = await Promise.all([
      db.query.projects.findMany({
        where,
        columns: projectSafeColumns,
        limit: pageSize,
        offset
      }),
      db.select({ total: count() }).from(projects).where(where)
    ])

    const total = totalResult[0]?.total ?? 0

    if (projs.length === 0) {
      return { items: [], total }
    }

    const projectIds = projs.map((p) => p.id)
    const flagCounts = await db
      .select({ projectId: flags.projectId, total: count() })
      .from(flags)
      .where(inArray(flags.projectId, projectIds))
      .groupBy(flags.projectId)

    return {
      items: projs.map((p) => ({
        ...p,
        flagCount: flagCounts.find((f) => f.projectId === p.id)?.total ?? 0
      })),
      total
    }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.listProjectsByOrg',
        orgId,
        orgMemberId,
        page: options.page ?? 1,
        pageSize: options.pageSize ?? 50
      },
      'Failed in db.projects.listProjectsByOrg'
    )
    throw error
  }
}

export async function getProjectBySlug(
  orgId: string,
  slug: string,
  log?: FastifyBaseLogger
) {
  try {
    return (
      (await db.query.projects.findFirst({
        where: and(eq(projects.orgId, orgId), eq(projects.slug, slug)),
        columns: projectSafeColumns
      })) ?? null
    )
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.getProjectBySlug', orgId, slug },
      'Failed in db.projects.getProjectBySlug'
    )
    throw error
  }
}

export async function getProjectBySlugForOrgMember(
  orgId: string,
  slug: string,
  orgMemberId: string,
  log?: FastifyBaseLogger
) {
  try {
    const project = await getProjectBySlug(orgId, slug, log)
    if (!project) {
      return null
    }

    const projectMembership = await db.query.projectMembers.findFirst({
      where: and(
        eq(projectMembers.orgMemberId, orgMemberId),
        eq(projectMembers.projectId, project.id)
      ),
      columns: { role: true }
    })

    if (!projectMembership) {
      return null
    }

    if (!project.active && projectMembership.role !== 'ADMIN') {
      return null
    }

    return {
      ...project,
      projectRole: projectMembership.role as 'ADMIN' | 'MEMBER'
    }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.getProjectBySlugForOrgMember',
        orgId,
        slug,
        orgMemberId
      },
      'Failed in db.projects.getProjectBySlugForOrgMember'
    )
    throw error
  }
}

export async function getProjectById(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: projectSafeColumns
    })

    if (!project) {
      return null
    }

    const [flagResult] = await db
      .select({ total: count() })
      .from(flags)
      .where(eq(flags.projectId, projectId))
    return { ...project, flagCount: flagResult?.total ?? 0 }
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.getProjectById', orgId, projectId },
      'Failed in db.projects.getProjectById'
    )
    throw error
  }
}

export async function createProject(
  orgId: string,
  data: { name: string; slug: string },
  log?: FastifyBaseLogger
) {
  try {
    const rawApiKey = generateApiKey()
    const publicKey = generatePublicKey()
    const [project] = await db
      .insert(projects)
      .values({
        id: crypto.randomUUID(),
        orgId,
        name: data.name,
        slug: data.slug,
        apiKey: hashApiKey(rawApiKey),
        publicKey,
        active: true
      })
      .returning(projectSafeReturning)
    return { ...project, apiKey: rawApiKey, publicKey, flagCount: 0 }
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.createProject',
        orgId,
        slug: data.slug
      },
      'Failed in db.projects.createProject'
    )
    throw error
  }
}

export async function updateProject(
  orgId: string,
  projectId: string,
  data: { name: string; slug: string },
  log?: FastifyBaseLogger
) {
  try {
    const [updated] = await db
      .update(projects)
      .set({ name: data.name, slug: data.slug, updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning(projectSafeReturning)
    return updated ?? null
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.updateProject',
        orgId,
        projectId,
        slug: data.slug
      },
      'Failed in db.projects.updateProject'
    )
    throw error
  }
}

export async function deleteProject(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const result = await db
      .delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning()
    return result.length > 0
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.deleteProject', orgId, projectId },
      'Failed in db.projects.deleteProject'
    )
    throw error
  }
}

export async function toggleProject(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: projectSafeColumns
    })

    if (!project) {
      return null
    }

    const [updated] = await db
      .update(projects)
      .set({ active: !project.active, updatedAt: new Date() })
      .where(eq(projects.id, projectId))
      .returning(projectSafeReturning)
    return updated ?? null
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.toggleProject', orgId, projectId },
      'Failed in db.projects.toggleProject'
    )
    throw error
  }
}

export async function getApiKey(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: { apiKey: true }
    })
    return project?.apiKey ?? null
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.getApiKey', orgId, projectId },
      'Failed in db.projects.getApiKey'
    )
    throw error
  }
}

export async function getOrCreatePublicKey(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
): Promise<string | null> {
  try {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: { id: true, publicKey: true }
    })

    if (!project) {
      return null
    }

    if (project.publicKey) {
      return project.publicKey
    }

    const publicKey = generatePublicKey()
    const [updated] = await db
      .update(projects)
      .set({ publicKey, updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning({ publicKey: projects.publicKey })

    return updated?.publicKey ?? null
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.getOrCreatePublicKey',
        orgId,
        projectId
      },
      'Failed in db.projects.getOrCreatePublicKey'
    )
    throw error
  }
}

export async function regeneratePublicKey(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
): Promise<{ publicKey: string } | null> {
  try {
    const publicKey = generatePublicKey()
    const [updated] = await db
      .update(projects)
      .set({ publicKey, updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning({ publicKey: projects.publicKey })

    return updated?.publicKey ? { publicKey: updated.publicKey } : null
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.regeneratePublicKey',
        orgId,
        projectId
      },
      'Failed in db.projects.regeneratePublicKey'
    )
    throw error
  }
}

export async function regenerateApiKey(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const newKey = generateApiKey()
    const [updated] = await db
      .update(projects)
      .set({ apiKey: hashApiKey(newKey), updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning()
    return updated ? newKey : null
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.regenerateApiKey',
        orgId,
        projectId
      },
      'Failed in db.projects.regenerateApiKey'
    )
    throw error
  }
}

export async function getWebhook(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: { webhookUrl: true }
    })
    return project !== undefined ? project.webhookUrl : undefined
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.getWebhook', orgId, projectId },
      'Failed in db.projects.getWebhook'
    )
    throw error
  }
}

export async function getWebhookSecret(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
): Promise<string | null | undefined> {
  try {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: { webhookSecret: true }
    })
    return project?.webhookSecret
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.getWebhookSecret', orgId, projectId },
      'Failed in db.projects.getWebhookSecret'
    )
    throw error
  }
}

export async function getProjectWebhookConfig(
  projectId: string,
  log?: FastifyBaseLogger
) {
  try {
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
      columns: { id: true, slug: true, webhookUrl: true, webhookSecret: true }
    })
    return project ?? null
  } catch (error) {
    log?.error(
      { err: error, scope: 'db.projects.getProjectWebhookConfig', projectId },
      'Failed in db.projects.getProjectWebhookConfig'
    )
    throw error
  }
}

export async function updateWebhook(
  orgId: string,
  projectId: string,
  webhookUrl: string | null,
  log?: FastifyBaseLogger
) {
  try {
    const existing = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.orgId, orgId)),
      columns: { webhookSecret: true }
    })
    if (!existing) {
      return null
    }

    const needsSecret = webhookUrl !== null && existing.webhookSecret === null
    const [updated] = await db
      .update(projects)
      .set({
        webhookUrl,
        ...(needsSecret
          ? { webhookSecret: randomBytes(32).toString('hex') }
          : {}),
        updatedAt: new Date()
      })
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning()
    return updated ?? null
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.updateWebhook',
        orgId,
        projectId,
        webhookConfigured: webhookUrl !== null
      },
      'Failed in db.projects.updateWebhook'
    )
    throw error
  }
}

export async function regenerateWebhookSecret(
  orgId: string,
  projectId: string,
  log?: FastifyBaseLogger
): Promise<{ webhookSecret: string } | null> {
  try {
    const newSecret = randomBytes(32).toString('hex')
    const [updated] = await db
      .update(projects)
      .set({ webhookSecret: newSecret, updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.orgId, orgId)))
      .returning()
    return updated ? { webhookSecret: newSecret } : null
  } catch (error) {
    log?.error(
      {
        err: error,
        scope: 'db.projects.regenerateWebhookSecret',
        orgId,
        projectId
      },
      'Failed in db.projects.regenerateWebhookSecret'
    )
    throw error
  }
}
