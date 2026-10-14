'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { logServerError } from '@canarygate/logger'
import { apiFetch } from '../api-fetch'
import { getFlags, type FlagList } from './queries'
import { invalidateProjectFlags } from '../cache/flag-invalidation'

const API_BASE = process.env.API_URL ?? 'http://localhost:3001'

const FLAGS_LIST_PATH = '/orgs/[orgSlug]/projects/[projectSlug]/flags'
const FLAG_DETAIL_PATH =
  '/orgs/[orgSlug]/projects/[projectSlug]/flags/[...flagKey]'

function invalidateFlagPages(
  projectId: string,
  context: { orgId: string; projectId: string; flagId?: string },
  includeDetail: boolean
) {
  try {
    invalidateProjectFlags(projectId)
    revalidatePath(FLAGS_LIST_PATH)

    if (includeDetail) {
      revalidatePath(FLAG_DETAIL_PATH)
    }
  } catch (error) {
    logServerError('flag invalidation falhou', error, context)
  }
}

async function getErrorMessage(res: Response) {
  try {
    const body = (await res.json()) as { message?: string }
    return body.message
  } catch {
    return undefined
  }
}

const createFlagSchema = z.object({
  name: z.string().min(1).max(100),
  key: z.string().min(1).max(100),
  description: z.string().max(500),
  type: z.enum(['boolean', 'rollout']),
  enabled: z.boolean().default(false),
  rolloutPercent: z.number().min(0).max(100),
  scheduleEnabled: z.boolean().optional(),
  scheduleDate: z.string().nullable().optional(),
  scheduleAction: z.enum(['enable', 'disable', 'rollout']).optional(),
  scheduleRolloutPercent: z.number().min(0).max(100).optional(),
  autoRolloutEnabled: z.boolean().optional(),
  autoRolloutIncreaseBy: z.number().min(1).max(100).optional(),
  autoRolloutEveryValue: z.number().int().min(1).optional(),
  autoRolloutEveryUnit: z.enum(['hours', 'days', 'weeks']).optional(),
  autoRolloutUntilMax: z.number().min(1).max(100).optional(),
  environments: z.array(z.string().min(1)).min(1).optional()
})

const updateFlagSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500),
  type: z.enum(['boolean', 'rollout']).optional(),
  enabled: z.boolean(),
  rolloutPercent: z.number().min(0).max(100),
  scheduleEnabled: z.boolean().optional(),
  scheduleDate: z.string().nullable().optional(),
  scheduleAction: z.enum(['enable', 'disable', 'rollout']).optional(),
  scheduleRolloutPercent: z.number().min(0).max(100).optional(),
  autoRolloutEnabled: z.boolean().optional(),
  autoRolloutIncreaseBy: z.number().min(1).max(100).optional(),
  autoRolloutEveryValue: z.number().int().min(1).optional(),
  autoRolloutEveryUnit: z.enum(['hours', 'days', 'weeks']).optional(),
  autoRolloutUntilMax: z.number().min(1).max(100).optional()
})

type CreateFlagResult =
  | { ok: true; data: { id: string } }
  | { ok: false; code?: 'plan_limit'; message?: string }

export async function createFlag(
  orgId: string,
  projectId: string,
  data: {
    name: string
    key: string
    description: string
    type: 'boolean' | 'rollout'
    enabled?: boolean
    rolloutPercent: number
    scheduleEnabled?: boolean
    scheduleDate?: string | null
    scheduleAction?: 'enable' | 'disable' | 'rollout'
    scheduleRolloutPercent?: number
    autoRolloutEnabled?: boolean
    autoRolloutIncreaseBy?: number
    autoRolloutEveryValue?: number
    autoRolloutEveryUnit?: 'hours' | 'days' | 'weeks'
    autoRolloutUntilMax?: number
    environments?: string[]
  }
): Promise<CreateFlagResult> {
  const parsed = createFlagSchema.safeParse(data)
  if (!parsed.success) {
    return { ok: false }
  }

  try {
    const url = new URL(`${API_BASE}/orgs/${orgId}/projects/${projectId}/flags`)
    const res = await apiFetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data)
    })
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        code?: string
        message?: string
      } | null
      return {
        ok: false,
        code: body?.code === 'plan_limit' ? 'plan_limit' : undefined,
        message: body?.message
      }
    }

    const data = (await res.json()) as { id: string }
    invalidateFlagPages(projectId, { orgId, projectId }, false)
    return { ok: true, data }
  } catch (error) {
    logServerError('createFlag falhou', error, { orgId, projectId })
    return { ok: false }
  }
}

export async function updateFlag(
  orgId: string,
  projectId: string,
  flagId: string,
  data: {
    name: string
    description: string
    type?: 'boolean' | 'rollout'
    enabled: boolean
    rolloutPercent: number
    scheduleEnabled?: boolean
    scheduleDate?: string | null
    scheduleAction?: 'enable' | 'disable' | 'rollout'
    scheduleRolloutPercent?: number
    autoRolloutEnabled?: boolean
    autoRolloutIncreaseBy?: number
    autoRolloutEveryValue?: number
    autoRolloutEveryUnit?: 'hours' | 'days' | 'weeks'
    autoRolloutUntilMax?: number
  },
  environmentSlug?: string
) {
  const parsed = updateFlagSchema.safeParse(data)
  if (!parsed.success) {
    return { ok: false }
  }

  try {
    const url = new URL(
      `${API_BASE}/orgs/${orgId}/projects/${projectId}/flags/${flagId}`
    )
    if (environmentSlug) {
      url.searchParams.set('environmentSlug', environmentSlug)
    }

    const res = await apiFetch(url.toString(), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data)
    })
    if (!res.ok) {
      return { ok: false, message: await getErrorMessage(res) }
    }
    invalidateFlagPages(projectId, { orgId, projectId, flagId }, true)
    return { ok: true }
  } catch (error) {
    logServerError('updateFlag falhou', error, {
      orgId,
      projectId,
      flagId,
      environmentSlug
    })
    return { ok: false }
  }
}

export async function deleteFlag(
  orgId: string,
  projectId: string,
  flagId: string
) {
  try {
    const res = await apiFetch(
      `${API_BASE}/orgs/${orgId}/projects/${projectId}/flags/${flagId}`,
      { method: 'DELETE' }
    )
    if (!res.ok) {
      return { ok: false, message: await getErrorMessage(res) }
    }
    invalidateFlagPages(projectId, { orgId, projectId, flagId }, false)
    return { ok: true }
  } catch (error) {
    logServerError('deleteFlag falhou', error, { orgId, projectId, flagId })
    return { ok: false }
  }
}

export async function loadMoreFlags(
  orgId: string,
  projectId: string,
  environmentSlug: string | undefined,
  page: number,
  pageSize = 50
): Promise<FlagList> {
  try {
    return await getFlags(orgId, projectId, environmentSlug, page, pageSize)
  } catch (error) {
    logServerError('loadMoreFlags falhou', error, {
      orgId,
      projectId,
      environmentSlug,
      page,
      pageSize
    })
    return { items: [], total: 0, page, pageSize }
  }
}
