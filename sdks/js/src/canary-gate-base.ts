import {
  ApiFlagRaw,
  ApiResponse,
  CanaryGateOptions,
  FlagData,
  FlagEvaluationContext
} from './types'
import { hashString } from './hash'
import { parseSseEventBlock } from './sse'

const DEFAULT_MAX_RECONNECT_DELAY_MS = 30_000
const DEFAULT_HEARTBEAT_TIMEOUT_MS = 65_000
const DEFAULT_POLL_INTERVAL_MS = 30_000
const MIN_POLL_INTERVAL_MS = 3_000
const DEFAULT_BASE_URL = 'https://api.canarygate.dev'
const FETCH_TIMEOUT_MS = 15_000

function resolveBaseUrl(): string {
  if (
    typeof process !== 'undefined' &&
    typeof process.env === 'object' &&
    process.env !== null
  ) {
    return (
      process.env.CANARYGATE_BASE_URL ??
      process.env.NEXT_PUBLIC_CANARYGATE_BASE_URL ??
      DEFAULT_BASE_URL
    ).replace(/\/$/, '')
  }
  return DEFAULT_BASE_URL
}

function isAbortError(error: unknown) {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  )
}

function parseTimestamp(value: string) {
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

export class CanaryGateBase {
  private readonly baseUrl: string
  private readonly environment: string | undefined
  private readonly reconnectDelay: number
  private readonly maxReconnectDelay: number
  private readonly heartbeatTimeoutMs: number
  private readonly pollIntervalMs: number
  private readonly onUpdate: ((flags: FlagData[]) => void) | undefined

  private cache = new Map<string, ApiFlagRaw>()
  private cacheVersions = new Map<string, number>()
  private readonly anonId: string
  private streamAbortController: AbortController | null = null
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  private heartbeatTimeout: ReturnType<typeof setTimeout> | null = null
  private pollTimeout: ReturnType<typeof setInterval> | null = null
  private streamRetryDelay: number
  private reconnectAttempts = 0
  private stale = false
  private lastSyncAt: string | null = null
  private destroyed = false
  private hasSynced = false
  private cacheSignature: string | null = null

  constructor(
    protected readonly apiKey: string,
    options: CanaryGateOptions = {},
    protected readonly streamEnabled: boolean,
    protected readonly anonIdFactory: () => string
  ) {
    this.baseUrl = resolveBaseUrl()
    this.environment = options.environment
    this.reconnectDelay = options.reconnectDelay ?? 5_000
    this.maxReconnectDelay = Math.max(
      options.maxReconnectDelay ?? DEFAULT_MAX_RECONNECT_DELAY_MS,
      this.reconnectDelay
    )
    this.heartbeatTimeoutMs =
      options.heartbeatTimeoutMs ?? DEFAULT_HEARTBEAT_TIMEOUT_MS
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS
    if (
      options.pollIntervalMs !== undefined &&
      options.pollIntervalMs > 0 &&
      options.pollIntervalMs < MIN_POLL_INTERVAL_MS
    ) {
      console.warn(
        `[canarygate] pollIntervalMs must be at least ${MIN_POLL_INTERVAL_MS}ms; clamped to ${MIN_POLL_INTERVAL_MS}.`
      )
      this.pollIntervalMs = MIN_POLL_INTERVAL_MS
    }
    this.streamRetryDelay = this.reconnectDelay
    this.anonId = anonIdFactory()
    this.onUpdate = options.onUpdate
  }

  async init(): Promise<void> {
    await this.fetchFlags()
    if (this.streamEnabled) {
      this.connectStream()
    } else {
      this.startPolling()
    }
  }

  private replaceCacheFromSnapshot(flags: ApiFlagRaw[], requestedAt: number) {
    const nextCache = new Map<string, ApiFlagRaw>()
    const nextVersions = new Map<string, number>()

    for (const flag of flags) {
      const nextVersion = parseTimestamp(flag.updatedAt)
      const currentVersion = this.cacheVersions.get(flag.key) ?? -1

      if (currentVersion > nextVersion && currentVersion > requestedAt) {
        const currentFlag = this.cache.get(flag.key)
        if (currentFlag) nextCache.set(flag.key, currentFlag)
        nextVersions.set(flag.key, currentVersion)
        continue
      }

      nextCache.set(flag.key, flag)
      nextVersions.set(flag.key, nextVersion)
    }

    for (const [key, currentVersion] of this.cacheVersions) {
      if (nextVersions.has(key) || currentVersion <= requestedAt) {
        continue
      }

      const currentFlag = this.cache.get(key)
      if (currentFlag) nextCache.set(key, currentFlag)
      nextVersions.set(key, currentVersion)
    }

    this.cache = nextCache
    this.cacheVersions = nextVersions
    this.stale = false
    this.lastSyncAt = new Date().toISOString()
    this.notifyIfChanged()
    this.hasSynced = true
  }

  private computeCacheSignature(): string {
    return Array.from(this.cache.entries())
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(
        ([key, flag]) =>
          `${key}:${flag.type}:${flag.enabled}:${flag.rolloutPercent}`
      )
      .join('|')
  }

  private notifyIfChanged(): void {
    if (!this.onUpdate) return

    const signature = this.computeCacheSignature()
    if (signature === this.cacheSignature) return

    this.cacheSignature = signature
    if (!this.hasSynced) return

    this.onUpdate(this.getFlags())
  }

  private async fetchFlags(): Promise<boolean> {
    const requestedAt = Date.now()

    try {
      const headers: Record<string, string> = { 'X-Api-Key': this.apiKey }
      if (this.environment) headers['X-Environment'] = this.environment
      const res = await fetch(`${this.baseUrl}/sdk/flags`, {
        headers,
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
      })
      if (!res.ok) {
        console.error(
          `[canarygate] Failed to fetch flags: ${res.status} ${res.statusText}`
        )
        this.stale = true
        return false
      }

      const body = (await res.json()) as ApiResponse
      this.replaceCacheFromSnapshot(body.flags, requestedAt)
      return true
    } catch (err) {
      console.error('[canarygate] Error fetching flags:', err)
      this.stale = true
      return false
    }
  }

  private applyFlagUpdate(raw: ApiFlagRaw) {
    const nextVersion = parseTimestamp(raw.updatedAt)
    const currentVersion = this.cacheVersions.get(raw.key) ?? -1

    if (nextVersion < currentVersion) return

    this.cacheVersions.set(raw.key, nextVersion)
    this.cache.set(raw.key, raw)
    this.notifyIfChanged()
  }

  private applyFlagDeletion(payload: { key: string; deletedAt: string }) {
    const nextVersion = parseTimestamp(payload.deletedAt)
    const currentVersion = this.cacheVersions.get(payload.key) ?? -1

    if (nextVersion < currentVersion) return

    this.cacheVersions.set(payload.key, nextVersion)
    this.cache.delete(payload.key)
    this.notifyIfChanged()
  }

  private handleStreamMessage(event: string, data: string) {
    if (event === 'connected' || event === 'connection-closing') return
    if (!data) return

    try {
      if (event === 'flag-deleted') {
        const payload = JSON.parse(data) as { key: string; deletedAt: string }
        this.applyFlagDeletion(payload)
        return
      }

      if (event === 'flag-updated' || event === 'flag-created') {
        this.applyFlagUpdate(JSON.parse(data) as ApiFlagRaw)
      }
    } catch (err) {
      console.error(`[canarygate] Failed to parse ${event} event:`, err)
    }
  }

  private clearHeartbeatTimeout() {
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout)
      this.heartbeatTimeout = null
    }
  }

  private bumpHeartbeatTimeout(abortController: AbortController) {
    this.clearHeartbeatTimeout()

    this.heartbeatTimeout = setTimeout(() => {
      if (this.streamAbortController === abortController && !this.destroyed) {
        abortController.abort()
      }
    }, this.heartbeatTimeoutMs)
  }

  private scheduleReconnect() {
    if (this.destroyed || this.reconnectTimeout) return

    const nextDelay = Math.min(
      this.streamRetryDelay * 2 ** this.reconnectAttempts,
      this.maxReconnectDelay
    )
    this.reconnectAttempts += 1

    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null
      this.connectStream()
    }, nextDelay)
  }

  private async consumeStream(abortController: AbortController) {
    try {
      const headers: Record<string, string> = { 'X-Api-Key': this.apiKey }
      if (this.environment) headers['X-Environment'] = this.environment

      const response = await fetch(`${this.baseUrl}/sdk/stream`, {
        headers,
        signal: abortController.signal,
        cache: 'no-store'
      })

      if (!response.ok) {
        console.error(
          `[canarygate] Failed to connect stream: ${response.status} ${response.statusText}`
        )
        this.stale = true
        return
      }

      if (!response.body) {
        console.error(
          '[canarygate] Stream body is not available in this runtime'
        )
        this.stale = true
        return
      }

      this.reconnectAttempts = 0
      this.bumpHeartbeatTimeout(abortController)

      if (this.stale) {
        await this.fetchFlags()
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (!abortController.signal.aborted) {
        const { done, value } = await reader.read()
        if (done) break

        this.bumpHeartbeatTimeout(abortController)
        buffer += decoder.decode(value, { stream: true })

        const blocks = buffer.split(/\r?\n\r?\n/)
        buffer = blocks.pop() ?? ''

        for (const block of blocks) {
          const parsedEvent = parseSseEventBlock(block)
          if (!parsedEvent) continue

          if (parsedEvent.retryMs !== undefined) {
            this.streamRetryDelay = parsedEvent.retryMs
          }

          this.handleStreamMessage(parsedEvent.event, parsedEvent.data)
        }
      }

      buffer += decoder.decode()

      if (buffer.trim()) {
        const parsedEvent = parseSseEventBlock(buffer)
        if (parsedEvent) {
          if (parsedEvent.retryMs !== undefined) {
            this.streamRetryDelay = parsedEvent.retryMs
          }
          this.handleStreamMessage(parsedEvent.event, parsedEvent.data)
        }
      }
    } catch (err) {
      if (!isAbortError(err)) {
        console.error('[canarygate] Stream connection failed:', err)
      }
    } finally {
      this.clearHeartbeatTimeout()
      if (this.streamAbortController === abortController) {
        this.streamAbortController = null
      }
      if (!this.destroyed) {
        this.stale = true
        this.scheduleReconnect()
      }
    }
  }

  private connectStream(): void {
    if (this.destroyed || this.streamAbortController) return

    const abortController = new AbortController()
    this.streamAbortController = abortController
    void this.consumeStream(abortController)
  }

  private startPolling(): void {
    if (
      this.destroyed ||
      this.streamEnabled ||
      this.pollIntervalMs <= 0 ||
      this.pollTimeout
    ) {
      return
    }

    this.pollTimeout = setInterval(() => {
      void this.fetchFlags()
    }, this.pollIntervalMs)
  }

  private stopPolling(): void {
    if (this.pollTimeout) {
      clearInterval(this.pollTimeout)
      this.pollTimeout = null
    }
  }

  getFlag(key: string, context?: FlagEvaluationContext): FlagData | undefined {
    const raw = this.cache.get(key)
    if (!raw) return undefined

    const evaluationId = context?.userId || this.anonId

    if (raw.type === 'rollout') {
      const inRollout =
        raw.enabled &&
        hashString(`${raw.key}:${evaluationId}`) < raw.rolloutPercent
      return {
        key: raw.key,
        type: 'rollout',
        enabled: inRollout,
        percent: raw.rolloutPercent
      }
    }

    return { key: raw.key, type: 'boolean', enabled: raw.enabled }
  }

  getFlags(context?: FlagEvaluationContext): FlagData[] {
    return Array.from(this.cache.keys()).map(
      (key) => this.getFlag(key, context)!
    )
  }

  isStale(): boolean {
    return this.stale
  }

  getLastSyncAt(): string | null {
    return this.lastSyncAt
  }

  disconnect(): void {
    this.destroyed = true
    this.stopPolling()
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }
    this.clearHeartbeatTimeout()
    this.streamAbortController?.abort()
    this.streamAbortController = null
  }
}
