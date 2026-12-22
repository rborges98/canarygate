export type FlagType = 'boolean' | 'rollout'

export type FlagUpsertEventData = {
  key: string
  type: FlagType
  enabled: boolean
  rolloutPercent: number
  updatedAt: string
}

export type FlagDeletedEventData = {
  key: string
  deletedAt: string
}

export type FlagEventName = 'flag-created' | 'flag-updated' | 'flag-deleted'

export type FlagEventEnvelope =
  | {
      event: 'flag-created' | 'flag-updated'
      projectId: string
      environmentId: string
      data: FlagUpsertEventData
    }
  | {
      event: 'flag-deleted'
      projectId: string
      environmentId: string
      data: FlagDeletedEventData
    }

export const FLAG_EVENTS_CHANNEL_PREFIX = 'flag-events'
export const FLAG_EVENTS_CHANNEL_PATTERN = `${FLAG_EVENTS_CHANNEL_PREFIX}:*`

export function buildFlagEventsChannel(
  projectId: string,
  environmentId: string
) {
  return `${FLAG_EVENTS_CHANNEL_PREFIX}:${projectId}:${environmentId}`
}

export function buildLocalFlagStreamKey(
  projectId: string,
  environmentId: string
) {
  return `${projectId}:${environmentId}`
}

export function serializeFlagEventEnvelope(envelope: FlagEventEnvelope) {
  return JSON.stringify(envelope)
}

const FLAG_EVENT_NAMES = new Set<FlagEventName>([
  'flag-created',
  'flag-updated',
  'flag-deleted'
])

const CONTROL_CHARS = /[\r\n]/

function isSafeIdentifier(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 200 &&
    !CONTROL_CHARS.test(value)
  )
}

function isValidUpsertData(data: unknown): data is FlagUpsertEventData {
  if (!data || typeof data !== 'object') {
    return false
  }

  const value = data as Record<string, unknown>

  return (
    isSafeIdentifier(value.key) &&
    (value.type === 'boolean' || value.type === 'rollout') &&
    typeof value.enabled === 'boolean' &&
    typeof value.rolloutPercent === 'number' &&
    Number.isFinite(value.rolloutPercent) &&
    value.rolloutPercent >= 0 &&
    value.rolloutPercent <= 100 &&
    typeof value.updatedAt === 'string'
  )
}

function isValidDeletedData(data: unknown): data is FlagDeletedEventData {
  if (!data || typeof data !== 'object') {
    return false
  }

  const value = data as Record<string, unknown>

  return isSafeIdentifier(value.key) && typeof value.deletedAt === 'string'
}

export function parseFlagEventEnvelope(message: string): FlagEventEnvelope {
  const parsed = JSON.parse(message) as Partial<FlagEventEnvelope>

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    typeof parsed.event !== 'string' ||
    !FLAG_EVENT_NAMES.has(parsed.event as FlagEventName) ||
    !isSafeIdentifier(parsed.projectId) ||
    !isSafeIdentifier(parsed.environmentId)
  ) {
    throw new Error('Invalid flag event envelope')
  }

  if (parsed.event === 'flag-deleted') {
    if (!isValidDeletedData(parsed.data)) {
      throw new Error('Invalid flag event envelope')
    }

    return {
      event: 'flag-deleted',
      projectId: parsed.projectId,
      environmentId: parsed.environmentId,
      data: parsed.data
    }
  }

  if (!isValidUpsertData(parsed.data)) {
    throw new Error('Invalid flag event envelope')
  }

  return {
    event: parsed.event as 'flag-created' | 'flag-updated',
    projectId: parsed.projectId,
    environmentId: parsed.environmentId,
    data: parsed.data
  }
}
