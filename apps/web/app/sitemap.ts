import type { MetadataRoute } from 'next'
import { readdir } from 'node:fs/promises'
import path from 'node:path'

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
const CONTENT_DIR = path.join(process.cwd(), 'content')

const LOCALES = ['pt', 'en'] as const
type Locale = (typeof LOCALES)[number]
const LOCALE_PREFIX: Record<Locale, string> = { pt: '', en: '/en' }

async function collectDocSlugs(
  dir: string,
  prefix: string[]
): Promise<string[]> {
  const slugs: string[] = []
  let entries

  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch (error) {
    console.error(`[sitemap] failed to read content directory: ${dir}`, error)
    return slugs
  }

  for (const entry of entries) {
    if (entry.name.startsWith('_')) continue

    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      slugs.push(...(await collectDocSlugs(fullPath, [...prefix, entry.name])))
      continue
    }

    if (!/\.(mdx|md)$/.test(entry.name)) continue

    const segments = [...prefix, entry.name.replace(/\.(mdx|md)$/, '')]
    const normalized =
      segments[segments.length - 1] === 'index'
        ? segments.slice(0, -1)
        : segments
    slugs.push(normalized.join('/'))
  }

  return slugs
}

function buildDocsUrl(locale: Locale, slug: string) {
  const docsPath = slug ? `/docs/${slug}` : '/docs'
  return `${LOCALE_PREFIX[locale]}${docsPath}`
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publicPaths = [
    '/',
    '/terms',
    '/privacy',
    '/en',
    '/en/terms',
    '/en/privacy'
  ]

  for (const locale of LOCALES) {
    const slugs = await collectDocSlugs(path.join(CONTENT_DIR, locale), [])

    for (const slug of slugs.sort()) {
      publicPaths.push(buildDocsUrl(locale, slug))
    }
  }

  return publicPaths.map((publicPath) => ({
    url: `${appUrl}${publicPath}`
  }))
}
