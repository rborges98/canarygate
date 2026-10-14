'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { ProjectCard } from '@/components/org/project-card'
import { PlanGatedLink } from '@/components/billing/plan-gated-link'
import { loadMoreProjects } from '@/server/projects/actions'
import type { ProjectItem } from '@/server/projects/queries'
import type { Plan } from '@/shared/billing/plans'

type Props = {
  projects: ProjectItem[]
  orgId: string
  orgSlug: string
  total: number
  page?: number
  pageSize?: number
  plan?: Plan
  projectsBlocked?: boolean
}

export function ProjectsList({
  projects,
  orgId,
  orgSlug,
  total,
  page = 1,
  pageSize = 50,
  plan = 'free',
  projectsBlocked = false
}: Props) {
  const [items, setItems] = useState(projects)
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
      const next = await loadMoreProjects(orgId, currentPage + 1, pageSize)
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
    startTransition
  ])

  return (
    <div className="px-4 py-4 sm:px-8 sm:py-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-cg-neutral-400 font-mono text-[12px]">
          {serverTotal} projects
        </p>
        <PlanGatedLink
          href={`/orgs/${orgSlug}/projects/new`}
          blocked={projectsBlocked}
          plan={plan}
          featureLabel="projects"
          className="bg-cg-indigo-300 hover:bg-cg-indigo-400 w-full rounded-lg px-4 py-2 text-center text-[12px] font-semibold text-white transition-colors sm:w-fit"
        >
          + New project
        </PlanGatedLink>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center col-span-full">
            <p className="text-cg-neutral-200 font-sans text-[14px] font-semibold">No projects yet</p>
            <p className="text-cg-neutral-500 font-sans text-[12px] leading-relaxed max-w-xs">
              Projects organize your feature flags. Create your first project to get started.
            </p>
            <PlanGatedLink
              href={`/orgs/${orgSlug}/projects/new`}
              blocked={projectsBlocked}
              plan={plan}
              featureLabel="projects"
              className="bg-cg-indigo-300 hover:bg-cg-indigo-400 mt-1 rounded-lg px-4 py-2 text-[12px] font-semibold text-white transition-colors"
            >
              + Create project
            </PlanGatedLink>
          </div>
        ) : (
          items.map((project) => (
            <ProjectCard
              key={project.projectId}
              orgSlug={orgSlug}
              name={project.name}
              slug={project.slug}
              active={project.active}
            />
          ))
        )}
      </div>

      {items.length > 0 && hasMore && <div ref={sentinelRef} aria-hidden />}
      {isPending && hasMore && (
        <div className="text-cg-neutral-500 mt-4 py-2 text-center font-mono text-[11px]">
          Loading more projects...
        </div>
      )}
      {items.length > 0 && !hasMore && (
        <div className="text-cg-neutral-600 mt-4 text-center font-mono text-[10px]">
          Showing all {serverTotal} projects
        </div>
      )}
    </div>
  )
}