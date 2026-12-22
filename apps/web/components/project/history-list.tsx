'use client'

import React, { useState, useTransition, useRef, useEffect } from 'react'
import { useTranslations } from 'next-intl'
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
  const t = useTranslations('history')
  const [entries, setEntries] = useState(initialEntries)
  const [serverTotal, setServerTotal] = useState(initialTotal)
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState<ActionFilter>('all')
  const [envFilter, setEnvFilter] = useState<string>('all')
  const [isPending, startTransition] = useTransition()
  const [sentinelVisible, setSentinelVisible] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [previousEntries, setPreviousEntries] = useState(initialEntries)

  if (initialEntries !== previousEntries) {
    setPreviousEntries(initialEntries)

    if (actionFilter === 'all' && envFilter === 'all') {
      setEntries(initialEntries)
      setServerTotal(initialTotal)
    }
  }

  const hasMore = entries.length < serverTotal

  const ACTION_DESCRIPTION_BY_TYPE: Record<ApiAction, string> = {
    created: t('action.created'),
    deleted: t('action.deleted'),
    toggled: t('action.toggled'),
    rollout_updated: t('action.rolloutUpdated'),
    updated: t('action.updated')
  }

  function actionToDescription(action: ApiAction): string {
    return ACTION_DESCRIPTION_BY_TYPE[action]
  }

  function formatActor(actorEmail: string): string {
    if (actorEmail === 'system-schedule') {
      return t('actor.schedule')
    }
    if (actorEmail === 'system-auto-rollout') {
      return t('actor.autoRollout')
    }
    if (actorEmail.startsWith('system-')) {
      return t('actor.worker')
    }
    return actorEmail
  }

  function formatTime(createdAt: string): string {
    const d = new Date(createdAt)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) {
      return t('time.justNow')
    }

    if (mins < 60) {
      return t('time.minutesAgo', { count: mins })
    }

    const hours = Math.floor(mins / 60)
    if (hours < 24) {
      return t('time.hoursAgo', { count: hours })
    }

    const days = Math.floor(hours / 24)
    if (days === 1) {
      return t('time.yesterday')
    }

    return t('time.daysAgo', { count: days })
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
        {isEnabled ? t('enabled') : t('disabled')}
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
          {word(t('changedFrom'))}
          {togglePill(!!before.enabled)}
          {word(t('to'))}
          {togglePill(!!after.enabled)}
        </div>
      )
    }

    if (action === 'rollout_updated') {
      return (
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          {word(t('changedFrom'))}
          {rolloutPill(before.rolloutPercent)}
          {word(t('to'))}
          {rolloutPill(after.rolloutPercent)}
        </div>
      )
    }

    if (action === 'updated') {
      const visibleKeys = new Set([
        'enabled',
        'rolloutPercent',
        'name',
        'description',
        'type'
      ])
      const allKeys = new Set([...Object.keys(before), ...Object.keys(after)])
      const diffs = Array.from(allKeys)
        .filter((key) => visibleKeys.has(key))
        .map((key) => {
          const fromVal = before[key]
          const toVal = after[key]
          if (fromVal === undefined || fromVal === toVal) {
            return null
          }

          return (
            <div key={key} className="flex flex-wrap items-center gap-1">
              {word(t('changedFrom'))}
              {valuePill(key, fromVal)}
              {word(t('to'))}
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

    startTransition(async () => {
      setSentinelVisible(false)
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
    const query = search.toLowerCase()
    const matchesSearch =
      entry.flagKey.toLowerCase().includes(query) ||
      entry.actorEmail.toLowerCase().includes(query) ||
      formatActor(entry.actorEmail).toLowerCase().includes(query)
    return matchesSearch
  })

  return (
    <div className="px-4 py-4 sm:px-8 sm:py-6">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('searchPlaceholder')}
        />

        <Select
          variant="compact"
          options={[
            { value: 'all', label: t('actionFilter.all') },
            { value: 'created', label: t('actionFilter.created') },
            { value: 'deleted', label: t('actionFilter.deleted') },
            { value: 'toggled', label: t('actionFilter.toggled') },
            { value: 'rollout_updated', label: t('actionFilter.rolloutUpdated') },
            { value: 'updated', label: t('actionFilter.updated') }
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
              { value: 'all', label: t('allEnvironments') },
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
                  {formatActor(entry.actorEmail)}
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
          {t('noEntries')}
        </div>
      )}

      {hasMore && (
        <div ref={sentinelRef} aria-hidden />
      )}

      {isPending && hasMore && (
        <div className="text-cg-neutral-500 mt-4 py-2 text-center font-mono text-[11px]">
          {t('loadingMore')}
        </div>
      )}

      {!hasMore && entries.length > 0 && (
        <div className="text-cg-neutral-600 mt-4 text-center font-mono text-[10px]">
          {t('showingAll', { count: serverTotal })}
        </div>
      )}
    </div>
  )
}
