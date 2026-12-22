'use client'

import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslations } from 'next-intl'
import { BookOpen, ChevronRight, Home, LayoutGrid, Menu, X } from 'lucide-react'
import { cn } from '@/shared/utils'
import { Link } from '@/i18n/navigation'

export type NavProject = {
  slug: string
  name: string
  role?: 'ADMIN' | 'MEMBER'
}

type MobileNavProps = {
  org?: { label: string; orgSlug: string }
  project?: { label: string; projectSlug: string }
  projects?: NavProject[]
}

const PARENT_ROW =
  'flex items-center gap-1.5 rounded-lg py-2 pr-2 text-[13px] text-cg-neutral-200 hover:bg-cg-bg-100 hover:text-white'
const LEAF_ROW =
  'flex items-center gap-1.5 rounded-lg py-2 pr-2 text-[13px] text-cg-neutral-300 transition-colors hover:bg-cg-bg-100 hover:text-white'

export function MobileNav({ org, project, projects = [] }: MobileNavProps) {
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const ids = new Set<string>()
    if (org) {
      ids.add(`org:${org.orgSlug}`)
      ids.add(`org-projects:${org.orgSlug}`)
    }
    if (project) {
      ids.add(`project:${project.projectSlug}`)
      ids.add(`project-flags:${project.projectSlug}`)
    }
    return ids
  })

  useEffect(() => {
    if (!open) {
      return
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  function GroupRow({
    id,
    label,
    href,
    depth,
    isExpanded
  }: {
    id: string
    label: string
    href: string
    depth: number
    isExpanded: boolean
  }) {
    return (
      <div
        className={PARENT_ROW}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        <Link
          href={href}
          onClick={() => setOpen(false)}
          className="text-cg-neutral-200 min-w-0 flex-1 truncate hover:text-white"
        >
          {label}
        </Link>
        <button
          type="button"
          onClick={() => toggle(id)}
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? t('collapse') : t('expand')} ${label}`}
          className="text-cg-neutral-500 hover:text-cg-neutral-200 shrink-0 rounded-md p-0.5 transition-colors"
        >
          <ChevronRight
            size={14}
            className={cn(
              'transition-transform duration-200',
              isExpanded && 'rotate-90'
            )}
          />
        </button>
      </div>
    )
  }

  function Leaf({
    label,
    href,
    depth
  }: {
    label: string
    href: string
    depth: number
  }) {
    return (
      <Link
        href={href}
        onClick={() => setOpen(false)}
        className={LEAF_ROW}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        <span className="bg-cg-neutral-700 h-1 w-1 shrink-0 rounded-full" />
        <span className="min-w-0 truncate">{label}</span>
      </Link>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('openMenu')}
        className="group flex h-9 w-9 items-center justify-center rounded-full border border-cg-bg-100 bg-cg-white-300/60 text-cg-neutral-300 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-cg-indigo-400/60 hover:bg-cg-indigo-400/10 hover:text-cg-neutral-100 md:hidden"
      >
        <span className="transition-transform duration-300 group-hover:scale-110">
          <Menu size={15} strokeWidth={1.8} />
        </span>
      </button>

      {open &&
        createPortal(
          <div className="fixed top-[60px] right-0 bottom-0 left-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <div className="bg-cg-bg-400 shadow-2xl absolute inset-y-0 left-0 flex w-[min(320px,85vw)] flex-col">
            <div className="border-cg-bg-100 flex h-12 shrink-0 items-center justify-between border-b px-4">
              <span className="text-cg-neutral-300 text-[13px] font-semibold">
                {t('navigation')}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('closeMenu')}
                className="text-cg-neutral-400 hover:text-white rounded-md p-1 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <nav
              className="flex flex-col gap-0.5 overflow-y-auto p-3"
              aria-label={t('mobileNavigation')}
            >
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-cg-neutral-300 transition-colors hover:bg-cg-bg-100 hover:text-white"
              >
                <Home size={14} strokeWidth={1.8} className="shrink-0" />
                <span className="truncate">{t('home')}</span>
              </Link>
              <Link
                href="/docs"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-cg-neutral-300 transition-colors hover:bg-cg-bg-100 hover:text-white"
              >
                <BookOpen size={14} strokeWidth={1.8} className="shrink-0" />
                <span className="truncate">{t('docs')}</span>
              </Link>
              <Link
                href="/orgs"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-cg-neutral-300 transition-colors hover:bg-cg-bg-100 hover:text-white"
              >
                <LayoutGrid size={14} strokeWidth={1.8} className="shrink-0" />
                <span className="truncate">{t('organizations')}</span>
              </Link>

              {org && (
                <>
                  <div className="text-cg-neutral-700 mt-2 mb-1 px-3 text-[10px] font-semibold tracking-[0.14em] uppercase">
                    {org.label}
                  </div>

                  <GroupRow
                    id={`org:${org.orgSlug}`}
                    label={t('projects')}
                    href={`/orgs/${org.orgSlug}/projects`}
                    depth={0}
                    isExpanded={expanded.has(`org:${org.orgSlug}`)}
                  />

                  {expanded.has(`org:${org.orgSlug}`) &&
                    projects.map((p) => (
                      <div key={p.slug}>
                        <GroupRow
                          id={`project:${p.slug}`}
                          label={p.name}
                          href={`/orgs/${org.orgSlug}/projects/${p.slug}/flags`}
                          depth={1}
                          isExpanded={expanded.has(`project:${p.slug}`)}
                        />
                        {expanded.has(`project:${p.slug}`) && (
                          <>
                            <GroupRow
                              id={`project-flags:${p.slug}`}
                              label={t('flags')}
                              href={`/orgs/${org.orgSlug}/projects/${p.slug}/flags`}
                              depth={2}
                              isExpanded={expanded.has(
                                `project-flags:${p.slug}`
                              )}
                            />
                            {expanded.has(`project-flags:${p.slug}`) &&
                              ['production', 'staging', 'development'].map(
                                (env) => (
                                  <Leaf
                                    key={env}
                                    label={
                                      env[0].toUpperCase() + env.slice(1)
                                    }
                                    href={`/orgs/${org.orgSlug}/projects/${p.slug}/flags/${env}`}
                                    depth={3}
                                  />
                                )
                              )}
                            <Leaf
                              label={t('members')}
                              href={`/orgs/${org.orgSlug}/projects/${p.slug}/members`}
                              depth={2}
                            />
                            {p.role === 'ADMIN' && (
                              <Leaf
                                label={t('history')}
                                href={`/orgs/${org.orgSlug}/projects/${p.slug}/history`}
                                depth={2}
                              />
                            )}
                            <Leaf
                              label={t('settings')}
                              href={`/orgs/${org.orgSlug}/projects/${p.slug}/settings`}
                              depth={2}
                            />
                          </>
                        )}
                      </div>
                    ))}

                  <Leaf
                    label={t('members')}
                    href={`/orgs/${org.orgSlug}/members`}
                    depth={0}
                  />
                  <Leaf
                    label={t('settings')}
                    href={`/orgs/${org.orgSlug}/settings`}
                    depth={0}
                  />
                </>
              )}
            </nav>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

export default MobileNav