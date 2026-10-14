'use client'

import React, { useState, useTransition, useRef, useEffect } from 'react'
import { Select } from '@/components/ui/select'
import { SearchInput } from '@/components/ui/search-input'
import { cn } from '@/shared/utils'
import { loadMoreHistory } from '@/server/history/actions'
import type { HistoryItem } from '@/server/history/queries'
import { ENVIRONMENTS, type Environment } from '@/shared/environments'

type ApiAction = HistoryItem['action']
type ActionFilter = 'all' | ApiAction

const ACTION_DOT_COLOR: Record<ApiAction, string> = {
  created: 'bg-cg-indigo-300',
  deleted: 'bg-cg-red-100',
  toggled: 'bg-cg-green-100',
  rollout_updated: 'bg-cg-yellow-200',
  updated: 'bg-cg-yellow-200'
}

const ACTION_DESCRIPTION_BY_TYPE: Record<ApiAction, string> = {
  created: 'created',
  deleted: 'deleted',
  toggled: 'toggled',
  rollout_updated: 'changed rollout of',
  updated: 'updated'
}

function actionToDescription(action: ApiAction): string {
  return ACTION_DESCRIPTION_BY_TYPE[action]
}

function formatTime(createdAt: string): string {
  const d = new Date(createdAt)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) {
    return 'just now'
  }

  if (mins < 60) {
    return `${mins} minute${mins > 1 ? 's' : ''} ago`
  }

  const hours = Math.floor(mins / 60)
  if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  }

  const days = Math.floor(hours / 24)
  if (days === 1) {
    return 'yesterday'
  }

  return `${days} days ago`
}

function renderChanges(entry: HistoryItem): React.ReactNode {
  const { action, changes } = entry

  if (action === 'created' || action === 'deleted' || !changes) {
    return null
  }

  const togglePill = (isEnabled: boolean) => (
    <span
      className={cn(
        'px-1.5 py-0.5 font-mono text-[10px]',
        isEnabled ? 'text-cg-green-100' : 'text-cg-red-100'
      )}
    >
      {isEnabled ? 'enabled' : 'disabled'}
    </span>
  )

  const rolloutPill = (value: unknown) => (
    <span className="text-cg-indigo-200 px-1.5 py-0.5 font-mono text-[10px]">
      {String(value)}%
    </span>
  )

  const textPill = (value: unknown) => (
    <span className="text-cg-neutral-300 px-1.5 py-0.5 font-mono text-[10px]">
      {String(value)}
    </span>
  )

  const word = (text: string) => (
    <span className="text-cg-neutral-500 font-mono text-[10px]">{text}</span>
  )

  const c = changes as {
    before?: Record<string, unknown>
    after?: Record<string, unknown>
  }
  const before = c.before ?? {}
  const after = c.after ?? {}

  const valuePill = (key: string, value: unknown) => {
    if (key === 'enabled') {
      return togglePill(!!value)
    }

    if (key === 'rolloutPercent') {
      return rolloutPill(value)
    }

    return textPill(value)
  }

  if (action === 'toggled') {
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-1">
        {word('changed from')}
        {togglePill(!!before.enabled)}
        {word('to')}
        {togglePill(!!after.enabled)}
      </div>
    )
  }

  if (action === 'rollout_updated') {
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-1">
        {word('changed from')}
        {rolloutPill(before.rolloutPercent)}
        {word('to')}
        {rolloutPill(after.rolloutPercent)}
      </div>
    )
  }

  if (action === 'updated') {
    const allKeys = new Set([...Object.keys(before), ...Object.keys(after)])
    const diffs = Array.from(allKeys)
      .map((key) => {
        const fromVal = before[key]
        const toVal = after[key]
        if (fromVal === undefined || fromVal === toVal) {
          return null
        }

        return (
          <div key={key} className="flex flex-wrap items-center gap-1">
            {word('changed from')}
            {valuePill(key, fromVal)}
            {word('to')}
            {valuePill(key, toVal)}
          </div>
        )
      })
      .filter(Boolean)
    if (diffs.length === 0) {
      return null
    }

    return <div className="mt-1.5 flex flex-col gap-1">{diffs}</div>
  }

  return null
}

type Props = {
  entries: HistoryItem[]
  total: number
  orgId: string
  projectId: string
  environments?: Environment[]
}

export function HistoryList({
  entries: initialEntries,
  total: initialTotal,
  orgId,
  projectId
}: Props) {
  const [entries, setEntries] = useState(initialEntries)
  const [serverTotal, setServerTotal] = useState(initialTotal)
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState<ActionFilter>('all')
  const [envFilter, setEnvFilter] = useState<string>('all')
  const [isPending, startTransition] = useTransition()
  const [sentinelVisible, setSentinelVisible] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const hasMore = entries.length < serverTotal

  function handleActionFilterChange(newFilter: ActionFilter) {
    setActionFilter(newFilter)
    startTransition(async () => {
      const action = newFilter === 'all' ? undefined : newFilter
      const envSlug = envFilter === 'all' ? undefined : envFilter
      const { items, total } = await loadMoreHistory(
        orgId,
        projectId,
        0,
        action,
        envSlug
      )
      setEntries(items)
      setServerTotal(total)
    })
  }

  function handleEnvFilterChange(newEnv: string) {
    setEnvFilter(newEnv)
    startTransition(async () => {
      const action = actionFilter === 'all' ? undefined : actionFilter
      const envSlug = newEnv === 'all' ? undefined : newEnv
      const { items, total } = await loadMoreHistory(
        orgId,
        projectId,
        0,
        action,
        envSlug
      )
      setEntries(items)
      setServerTotal(total)
    })
  }

  useEffect(() => {
    const node = sentinelRef.current
    if (!node) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setSentinelVisible(entry.isIntersecting)
        }
      },
      { rootMargin: '400px 0px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!sentinelVisible || !hasMore || isPending) {
      return
    }

    setSentinelVisible(false)
    startTransition(async () => {
      const action = actionFilter === 'all' ? undefined : actionFilter
      const envSlug = envFilter === 'all' ? undefined : envFilter
      const { items } = await loadMoreHistory(
        orgId,
        projectId,
        entries.length,
        action,
        envSlug
      )
      setEntries((prev) => [...prev, ...items])
    })
  }, [
    sentinelVisible,
    hasMore,
    isPending,
    actionFilter,
    envFilter,
    entries.length,
    orgId,
    projectId,
    startTransition
  ])

  const filtered = entries.filter((entry) => {
    const matchesSearch =
      entry.flagKey.toLowerCase().includes(search.toLowerCase()) ||
      entry.actorEmail.toLowerCase().includes(search.toLowerCase())
    return matchesSearch
  })

  return (
    <div className="px-4 py-4 sm:px-8 sm:py-6">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Filter by flag or member..."
        />

        <Select
          variant="compact"
          options={[
            { value: 'all', label: 'All actions' },
            { value: 'created', label: 'Created' },
            { value: 'deleted', label: 'Deleted' },
            { value: 'toggled', label: 'Toggled' },
            { value: 'rollout_updated', label: 'Rollout changed' },
            { value: 'updated', label: 'Updated' }
          ]}
          value={actionFilter}
          onChange={(e) =>
            handleActionFilterChange(e.target.value as ActionFilter)
          }
          className="w-full sm:w-auto"
        />

        {ENVIRONMENTS.length > 0 && (
          <Select
            variant="compact"
            options={[
              { value: 'all', label: 'All environments' },
              ...ENVIRONMENTS.map((e) => ({ value: e.slug, label: e.name }))
            ]}
            value={envFilter}
            onChange={(e) => handleEnvFilterChange(e.target.value)}
            className="w-full sm:w-auto"
          />
        )}
      </div>

      <div className="flex flex-col gap-0 px-1 py-2">
        {filtered.map((entry, i) => (
          <div key={entry.id} className="flex items-start gap-3 py-3">
            <div className="mt-1.5 flex flex-col items-center">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  ACTION_DOT_COLOR[entry.action]
                )}
              />
              {i < filtered.length - 1 && (
                <div
                  className="bg-cg-bg-100 mt-1 w-px flex-1"
                  style={{ height: '28px' }}
                />
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-cg-neutral-200 text-[12px] font-semibold">
                  {entry.actorEmail}
                </span>
                <span className="text-cg-neutral-400 text-[11px]">
                  {actionToDescription(entry.action)}
                </span>
                <span className="text-cg-indigo-200 font-mono text-[11px] font-semibold">
                  {entry.flagKey}
                </span>
              </div>
              {renderChanges(entry)}
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-cg-neutral-500 font-mono text-[10px]">
                  {formatTime(entry.createdAt)}
                </span>
                {entry.environmentSlug && (
                  <>
                    <span className="text-cg-neutral-600 text-[10px]">·</span>
                    <span className="text-cg-neutral-500 font-mono text-[10px]">
                      {entry.environmentSlug}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-cg-neutral-600 py-8 text-center font-mono text-[12px]">
          No entries found
        </div>
      )}

      {hasMore && (
        <div ref={sentinelRef} aria-hidden />
      )}

      {isPending && hasMore && (
        <div className="text-cg-neutral-500 mt-4 py-2 text-center font-mono text-[11px]">
          Loading more entries...
        </div>
      )}

      {!hasMore && entries.length > 0 && (
        <div className="text-cg-neutral-600 mt-4 text-center font-mono text-[10px]">
          Showing all {serverTotal} entries
        </div>
      )}
    </div>
  )
}
