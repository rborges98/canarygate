'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { Badge, type BadgeColor } from '@/components/ui/badge'
import { SearchInput } from '@/components/ui/search-input'
import { PlanGatedLink } from '@/components/billing/plan-gated-link'
import { cn } from '@/shared/utils'
import { loadMoreFlags } from '@/server/flags/actions'
import type { FlagItem } from '@/server/flags/queries'
import type { Plan } from '@/shared/billing/plans'

type FilterTab = 'all' | 'enabled' | 'disabled' | 'rollout'

const dotColor: Record<FlagItem['status'], string> = {
  enabled: 'bg-cg-green-100 shadow-[0_0_6px_rgba(34,197,94,0.5)]',
  disabled: 'bg-cg-red-100 shadow-[0_0_5px_rgba(239,68,68,0.4)]',
  rollout: 'bg-cg-yellow-200 shadow-[0_0_6px_rgba(234,179,8,0.5)]'
}

const FLAG_STATUS_BADGE_COLOR: Record<FlagItem['status'], BadgeColor> = {
  enabled: 'green',
  disabled: 'red',
  rollout: 'yellow'
}

type Props = {
  flags: FlagItem[]
  orgId: string
  projectId: string
  orgSlug: string
  projectSlug: string
  currentEnv?: string
  total: number
  page?: number
  pageSize?: number
  plan?: Plan
  createFlagBlocked?: boolean
}

function buildFlagHref(
  orgSlug: string,
  projectSlug: string,
  flagKey: string,
  currentEnv?: string
) {
  const encodedFlagKeyPath = flagKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')

  return `/orgs/${orgSlug}/projects/${projectSlug}/flags/${encodedFlagKeyPath}${currentEnv ? `?env=${currentEnv}` : ''}`
}

export function FlagsList({
  flags,
  orgId,
  projectId,
  orgSlug,
  projectSlug,
  currentEnv,
  total,
  page = 1,
  pageSize = 50,
  plan = 'free',
  createFlagBlocked = false
}: Props) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterTab>('all')
  const [items, setItems] = useState(flags)
  const [serverTotal, setServerTotal] = useState(total)
  const [currentPage, setCurrentPage] = useState(page)
  const [isPending, startTransition] = useTransition()
  const [sentinelVisible, setSentinelVisible] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const hasMore = items.length < serverTotal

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
      const next = await loadMoreFlags(
        orgId,
        projectId,
        currentEnv,
        currentPage + 1,
        pageSize
      )
      setItems((prev) => [...prev, ...next.items])
      setServerTotal(next.total)
      setCurrentPage(next.page)
    })
  }, [
    sentinelVisible,
    hasMore,
    isPending,
    currentPage,
    pageSize,
    orgId,
    projectId,
    currentEnv,
    startTransition
  ])

  const filtered = items.filter((f) => {
    const matchesSearch =
      f.key.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || f.status === filter
    return matchesSearch && matchesFilter
  })

  return (
    <div className="px-4 py-4 sm:px-8 sm:py-6">
      <div className="mb-4 flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search flags..."
          className="w-full min-w-0 sm:w-auto sm:flex-1"
        />

        <div className="-mx-1 flex w-full gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:w-auto sm:overflow-visible sm:p-0">
          {(['all', 'enabled', 'disabled', 'rollout'] as FilterTab[]).map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-colors',
                  filter === tab
                    ? 'border-cg-indigo-600 bg-cg-indigo-950 text-cg-indigo-100'
                    : 'border-cg-bg-100 text-cg-neutral-500 hover:text-cg-neutral-300'
                )}
              >
                {tab}
              </button>
            )
          )}
        </div>

        <PlanGatedLink
          href={`/orgs/${orgSlug}/projects/${projectSlug}/flags/new`}
          blocked={createFlagBlocked}
          plan={plan}
          featureLabel="feature flags"
          className="bg-cg-indigo-300 hover:bg-cg-indigo-400 w-full rounded-lg px-4 py-2 text-center text-[11px] font-semibold text-white transition-colors sm:ml-auto sm:w-fit sm:text-[12px]"
        >
          + New flag
        </PlanGatedLink>
      </div>

      <div className="flex flex-col gap-1.5">
        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-cg-neutral-200 font-sans text-[13px] font-semibold">No flags yet</p>
            <p className="text-cg-neutral-500 font-sans text-[11px] leading-relaxed max-w-xs">
              This environment has no feature flags. Create your first flag to start controlling feature rollouts.
            </p>
            <PlanGatedLink
              href={`/orgs/${orgSlug}/projects/${projectSlug}/flags/new`}
              blocked={createFlagBlocked}
              plan={plan}
              featureLabel="feature flags"
              className="bg-cg-indigo-300 hover:bg-cg-indigo-400 mt-1 rounded-lg px-4 py-2 text-[12px] font-semibold text-white transition-colors"
            >
              + Create flag
            </PlanGatedLink>
          </div>
        ) : (
          <>
            {filtered.map((flag) => (
              <Link
                key={flag.key}
                href={buildFlagHref(orgSlug, projectSlug, flag.key, currentEnv)}
                className="border-cg-bg-100 bg-cg-white-300 hover:border-cg-neutral-700 hover:bg-cg-white-100 grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-lg border px-4 py-3 transition-all sm:gap-3.5"
              >
                <div
                  className={cn(
                    'h-2 w-2 shrink-0 rounded-full',
                    dotColor[flag.status],
                    flag.status === 'enabled' && 'animate-pulse'
                  )}
                />
                <div className="min-w-0">
                  <div className="truncate font-mono text-[12px] font-semibold text-white sm:text-[13px]">
                    {flag.key}
                  </div>
                  <div className="text-cg-neutral-300 mt-0.5 truncate text-[10px] sm:text-[11px]">
                    {flag.description}
                  </div>
                </div>
                {flag.status === 'rollout' && flag.rollout !== undefined ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="bg-cg-yellow-400/30 h-1 w-14 overflow-hidden rounded-full hidden sm:block">
                      <div
                        className="from-cg-yellow-300 to-cg-yellow-100 bg-linear-to-r h-full"
                        style={{ width: `${flag.rollout}%` }}
                      />
                    </div>
                    <span className="text-cg-yellow-200 font-mono text-[11px]">
                      {flag.rollout}%
                    </span>
                  </div>
                ) : (
                  <Badge color={FLAG_STATUS_BADGE_COLOR[flag.status]}>
                    {flag.status}
                  </Badge>
                )}
              </Link>
            ))}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-16 text-center">
                <p className="text-cg-neutral-200 font-sans text-[13px] font-semibold">No flags match your search</p>
                <p className="text-cg-neutral-500 font-sans text-[11px]">
                  Try a different name or clear your filters.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {items.length > 0 && hasMore && <div ref={sentinelRef} aria-hidden />}
      {isPending && hasMore && (
        <div className="text-cg-neutral-500 mt-4 py-2 text-center font-mono text-[11px]">
          Loading more flags...
        </div>
      )}
      {items.length > 0 && !hasMore && (
        <div className="text-cg-neutral-600 mt-4 text-center font-mono text-[10px]">
          Showing all {serverTotal} flags
        </div>
      )}
    </div>
  )
}
