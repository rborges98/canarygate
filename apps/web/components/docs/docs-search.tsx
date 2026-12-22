'use client'

import MiniSearch from 'minisearch'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import Modal from '@/components/ui/modal'
import { SearchInput } from '@/components/ui/search-input'
import { Link } from '@/i18n/navigation'
import { useKeyboardShortcut } from '@/shared/hooks/use-keyboard-shortcut'
import { cn } from '@/shared/utils'

type DocsSearchEntry = {
  id: string
  locale: string
  slug: string[]
  url: string
  title: string
  description: string
  summary: string
  section: string
  sectionOrder: number
  subsection: string | null
  headings: string[]
  keywords: string[]
  aliases: string[]
  content: string
  readingTimeMinutes: number
  searchable: boolean
  isIndexPage: boolean
  searchBoost: number
  canonical: string | null
  ogTitle: string | null
  ogDescription: string | null
  ogImage: string | null
}

type DocsSearchPayload = {
  generatedAt: string
  total: number
  entries: DocsSearchEntry[]
}

type DocsSearchIndexDocument = DocsSearchEntry & {
  keywordsText: string
  headingsText: string
  aliasesText: string
}

type DocsSearchResult = Pick<
  DocsSearchEntry,
  | 'id'
  | 'url'
  | 'title'
  | 'description'
  | 'summary'
  | 'section'
  | 'subsection'
  | 'headings'
  | 'keywords'
  | 'readingTimeMinutes'
  | 'isIndexPage'
  | 'searchBoost'
> & {
  score: number
}

const SEARCH_DATA_URL = '/docs-search-data.json'
const SEARCH_FIELDS = [
  'title',
  'summary',
  'description',
  'keywordsText',
  'aliasesText',
  'headingsText',
  'content'
] as const

let cachedPayload: DocsSearchPayload | null = null
const indexCache = new Map<string, MiniSearch<DocsSearchIndexDocument>>()

function createSearchIndex(entries: DocsSearchEntry[]) {
  const index = new MiniSearch<DocsSearchIndexDocument>({
    fields: [...SEARCH_FIELDS],
    storeFields: [
      'id',
      'url',
      'title',
      'description',
      'summary',
      'section',
      'subsection',
      'headings',
      'keywords',
      'readingTimeMinutes',
      'isIndexPage',
      'searchBoost'
    ],
    searchOptions: {
      boost: {
        title: 8,
        keywordsText: 6,
        aliasesText: 6,
        headingsText: 5,
        summary: 4,
        description: 3,
        content: 1.5
      },
      prefix: true
    }
  })

  index.addAll(
    entries.map((entry) => ({
      ...entry,
      keywordsText: entry.keywords.join(' '),
      headingsText: entry.headings.join(' '),
      aliasesText: entry.aliases.join(' ')
    }))
  )

  return index
}

function getSearchIndex(locale: string, entries: DocsSearchEntry[]) {
  const cached = indexCache.get(locale)
  if (cached) {
    return cached
  }

  const index = createSearchIndex(entries)
  indexCache.set(locale, index)
  return index
}

async function loadDocsSearch() {
  if (cachedPayload) {
    return cachedPayload
  }

  let response: Response

  try {
    response = await fetch(SEARCH_DATA_URL, {
      method: 'GET',
      cache: 'no-store'
    })
  } catch (err) {
    console.error('[docs-search] fetch failed', err)
    throw new Error(
      'Failed to fetch the search index: ' +
        (err instanceof Error ? err.message : String(err))
    )
  }

  if (!response.ok) {
    const status = `${response.status} ${response.statusText}`
    const bodyText = await response
      .clone()
      .text()
      .catch(() => '')
    console.error('[docs-search] bad response', { status, bodyText })
    throw new Error(`Failed to load the search index (${status})`)
  }

  const payload = (await response.json()) as DocsSearchPayload

  cachedPayload = payload

  return payload
}

function buildDefaultResults(entries: DocsSearchEntry[]) {
  return [...entries]
    .sort((left, right) => {
      const sectionDelta =
        (left.sectionOrder ?? Number.MAX_SAFE_INTEGER) -
        (right.sectionOrder ?? Number.MAX_SAFE_INTEGER)
      if (sectionDelta !== 0) {
        return sectionDelta
      }

      const boostDelta = right.searchBoost - left.searchBoost
      if (boostDelta !== 0) {
        return boostDelta
      }

      const indexDelta = Number(right.isIndexPage) - Number(left.isIndexPage)
      if (indexDelta !== 0) {
        return indexDelta
      }

      return left.url.localeCompare(right.url)
    })
    .slice(0, 8)
    .map((entry) => ({
      id: entry.id,
      url: entry.url,
      title: entry.title,
      description: entry.description,
      summary: entry.summary,
      section: entry.section,
      subsection: entry.subsection,
      headings: entry.headings,
      keywords: entry.keywords,
      readingTimeMinutes: entry.readingTimeMinutes,
      isIndexPage: entry.isIndexPage,
      searchBoost: entry.searchBoost,
      score: entry.searchBoost
    }))
}

function searchDocs(
  index: MiniSearch<DocsSearchIndexDocument>,
  query: string
): DocsSearchResult[] {
  return index
    .search(query, {
      prefix: true,
      fuzzy: query.length > 4 ? 0.2 : false,
      boost: {
        title: 8,
        keywordsText: 6,
        aliasesText: 6,
        headingsText: 5,
        summary: 4,
        description: 3,
        content: 1.5
      }
    })
    .slice(0, 10)
    .map((result) => ({
      id: result.id,
      url: result.url,
      title: result.title,
      description: result.description,
      summary: result.summary,
      section: result.section,
      subsection: result.subsection,
      headings: result.headings,
      keywords: result.keywords,
      readingTimeMinutes: result.readingTimeMinutes,
      isIndexPage: result.isIndexPage,
      searchBoost: result.searchBoost,
      score: result.score
    }))
}

export default function DocsSearch() {
  const t = useTranslations('docs')
  const locale = useLocale()
  const pathname = usePathname()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [payload, setPayload] = useState<DocsSearchPayload | null>(
    cachedPayload
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const deferredQuery = useDeferredValue(query)

  useKeyboardShortcut({
    key: 'k',
    metaOrCtrl: true,
    preventDefault: true,
    ignoreWhenTyping: true,
    handler: () => {
      setOpen((current) => !current)
    }
  })

  useKeyboardShortcut({
    key: 'Escape',
    handler: () => {
      setOpen(false)
    }
  })

  useEffect(() => {
    setOpen(false)
    setQuery('')
  }, [pathname])

  useEffect(() => {
    if (!open || payload) {
      return
    }

    let cancelled = false

    void loadDocsSearch()
      .then((nextPayload) => {
        if (cancelled) {
          return
        }

        setPayload(nextPayload)
        setErrorMessage(null)
      })
      .catch((error) => {
        if (cancelled) {
          return
        }

        console.error('[docs-search] loadDocsSearch error', error)

        setErrorMessage(
          error instanceof Error
            ? error.message
            : t('search.errorFallback')
        )
      })

    return () => {
      cancelled = true
    }
  }, [open, payload, t])

  useEffect(() => {
    if (!open) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [open])

  useEffect(() => {
    if (!open) {
      setQuery('')
      setErrorMessage(null)
    }
  }, [open])

  const results = useMemo(() => {
    const entries = (payload?.entries ?? []).filter(
      (entry) => entry.locale === locale
    )
    if (entries.length === 0) {
      return []
    }

    const normalizedQuery = deferredQuery.trim()

    if (normalizedQuery.length === 0) {
      return buildDefaultResults(entries)
    }

    const index = getSearchIndex(locale, entries)
    return searchDocs(index, normalizedQuery)
  }, [deferredQuery, locale, payload])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-cg-bg-100 bg-cg-bg-300/80 hover:bg-cg-bg-200 hidden min-w-55 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition md:flex"
        aria-label={t('search.openAriaLabel')}
      >
        <span className="flex items-center gap-2">
          <svg
            className="text-cg-neutral-400 h-3.5 w-3.5 shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="6.5" cy="6.5" r="4" />
            <path d="M10 10l3 3" />
          </svg>
          <span className="text-cg-neutral-300 font-sans text-[12px]">
            {t('search.triggerLabel')}
          </span>
        </span>
        <kbd className="border-cg-bg-100 bg-cg-bg-200 text-cg-neutral-500 rounded-md border px-1.5 py-0.5 font-mono text-[10px]">
          Ctrl K
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-cg-bg-100 bg-cg-bg-300/80 hover:bg-cg-bg-200 flex h-10 w-10 items-center justify-center rounded-xl border transition md:hidden"
        aria-label={t('search.openAriaLabel')}
      >
        <svg
          className="text-cg-neutral-300 h-4 w-4"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="6.5" cy="6.5" r="4" />
          <path d="M10 10l3 3" />
        </svg>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} className="max-w-190">
        <div className="border-cg-bg-100 border-b px-4 py-4">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder={t('search.placeholder')}
            inputRef={inputRef}
            className="bg-cg-bg-200 w-full"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-cg-neutral-500 font-sans text-[12px]">
              {t('search.description')}
            </p>
            <span className="text-cg-neutral-600 font-mono text-[10px] tracking-[0.18em] uppercase">
              Ctrl K
            </span>
          </div>
        </div>

        <div className="bg-cg-bg-300 max-h-[65vh] min-h-55 overflow-y-auto p-2">
          {errorMessage ? (
            <div className="flex min-h-50 items-center justify-center px-6 text-center">
              <div>
                <p className="text-cg-neutral-100 font-sans text-[14px] font-semibold">
                  {t('search.errorTitle')}
                </p>
                <p className="text-cg-neutral-500 mt-2 font-sans text-[12px] leading-relaxed">
                  {errorMessage}
                </p>
              </div>
            </div>
          ) : !payload ? (
            <div className="flex min-h-50 items-center justify-center px-6 text-center">
              <div>
                <p className="text-cg-neutral-100 font-sans text-[14px] font-semibold">
                  {t('search.loadingTitle')}
                </p>
                <p className="text-cg-neutral-500 mt-2 font-sans text-[12px] leading-relaxed">
                  {t('search.loadingDescription')}
                </p>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="flex min-h-50 items-center justify-center px-6 text-center">
              <div>
                <p className="text-cg-neutral-100 font-sans text-[14px] font-semibold">
                  {t('search.emptyTitle')}
                </p>
                <p className="text-cg-neutral-500 mt-2 font-sans text-[12px] leading-relaxed">
                  {t.rich('search.emptyDescription', {
                    code: (chunks) => <span className="font-mono">{chunks}</span>
                  })}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between px-2 pb-2">
                <p className="text-cg-neutral-500 font-sans text-[11px] tracking-[0.14em] uppercase">
                  {deferredQuery.trim().length > 0
                    ? t('search.resultsLabel')
                    : t('search.suggestionsLabel')}
                </p>
                <p className="text-cg-neutral-600 font-sans text-[11px]">
                  {t('search.resultCount', { count: results.length })}
                </p>
              </div>

              <ul className="space-y-2">
                {results.map((result) => (
                  <li key={result.id}>
                    <Link
                      href={result.url}
                      onClick={() => setOpen(false)}
                      className="border-cg-bg-300 hover:border-cg-bg-100 hover:bg-cg-bg-200/80 block rounded-2xl border px-4 py-3 transition"
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-cg-indigo-300 font-sans text-[11px] font-semibold tracking-[0.14em] uppercase">
                          {result.section}
                        </span>
                        {result.subsection ? (
                          <span className="text-cg-neutral-600 font-sans text-[11px]">
                            {result.subsection}
                          </span>
                        ) : null}
                        <span className="text-cg-neutral-600 font-sans text-[11px]">
                          {t('search.readingTime', {
                            minutes: result.readingTimeMinutes
                          })}
                        </span>
                      </div>

                      <div className="text-cg-neutral-100 font-sans text-[14px] font-semibold">
                        {result.title}
                      </div>

                      <p className="text-cg-neutral-400 mt-1 font-sans text-[12px] leading-relaxed">
                        {result.summary || result.description}
                      </p>

                      {result.headings.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {result.headings.slice(0, 3).map((heading) => (
                            <span
                              key={heading}
                              className={cn(
                                'border-cg-bg-100 bg-cg-bg-300 text-cg-neutral-500 rounded-full border px-2.5 py-1 font-sans text-[11px]'
                              )}
                            >
                              {heading}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Modal>
    </>
  )
}
