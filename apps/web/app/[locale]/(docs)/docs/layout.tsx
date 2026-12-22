import { Layout } from 'nextra-theme-docs'
import { getPageMap } from 'nextra/page-map'
import type { PageMapItem } from 'nextra'
import { Fragment, type ReactNode } from 'react'
import DocsSearch from '@/components/docs/docs-search'
import { DocsMenuToggle } from '@/components/docs/docs-menu-toggle'
import { Nav } from '@/components/branding/nav'
import { getSession } from '@/shared/auth'
import 'nextra-theme-docs/style.css'

function filterDocsPageMap(pageMap: PageMapItem[]) {
  return pageMap.filter((item) => !('children' in item && item.name === 'docs'))
}

export default async function DocsLayout({
  children,
  params
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const pageMap = filterDocsPageMap(await getPageMap(`/${locale}/docs`))
  const session = await getSession()

  return (
    <div className="text-cg-neutral-100 bg-background [&_aside]:bg-background! [&_nav]:text-cg-neutral-100 [&_aside]:text-cg-neutral-100 [&_aside_a]:text-cg-neutral-100! [&_aside_button]:text-cg-neutral-100! [&_aside_a:hover]:text-cg-indigo-300! [&_aside_button:hover]:text-cg-indigo-300! [&_nav_a:not([data-navbar-cta])]:text-cg-neutral-100! [&_nav_a:not([data-navbar-cta]):hover]:text-cg-indigo-300! [&_nav_button:hover]:text-cg-indigo-300! [&_article_:where(h1,h2,h3,h4,h5,h6,p,li,blockquote,strong,th,td)]:text-cg-neutral-100! [&_article_a]:text-cg-indigo-300! [&_article_a:hover]:text-cg-indigo-300! [--nextra-bg:10_10_10] [--nextra-navbar-height:60px] [--x-font-mono:var(--font-mono)] [--x-font-sans:var(--font-sans)] [&_article_a]:decoration-[color-mix(in_oklab,var(--color-cg-indigo-300)_45%,transparent)] [&_aside_a]:[transition:color_150ms_ease] [&_aside_button]:[transition:color_150ms_ease]">
      <Layout
        navbar={
          <div key="docs-navbar" className="sticky top-0 z-30 bg-background">
            <Nav
              user={session?.user ?? null}
              hideMobileNav
              rightExtras={
                <>
                  <DocsMenuToggle />
                  <DocsSearch />
                </>
              }
            />
          </div>
        }
        pageMap={pageMap}
        footer={null}
        copyPageButton={false}
        darkMode={false}
        nextThemes={{ forcedTheme: 'dark' }}
        sidebar={{
          autoCollapse: false,
          defaultMenuCollapseLevel: 1,
          defaultOpen: true,
          toggleButton: false
        }}
        editLink={null}
        docsRepositoryBase="https://github.com/canarygate/canarygate"
      >
        <Fragment key="docs-content">{children}</Fragment>
      </Layout>
    </div>
  )
}
