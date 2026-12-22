import { House, BookOpen } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/utils'
import { Link } from '@/i18n/navigation'
import { Logo } from '@/components/branding/logo'
import { UserMenu } from '@/components/branding/user-menu'
import { LanguageSwitcher } from '@/components/branding/language-switcher'
import { MobileNav, type NavProject } from '@/components/branding/mobile-nav'
import { IconLink } from '@/components/ui/icon-link'
import type { SessionUser } from '@/shared/auth'

type NavProps = {
  org?: { label: string; orgSlug: string }
  project?: { label: string; projectSlug: string }
  className?: string
  user?: SessionUser | null
  projects?: NavProject[]
  rightExtras?: React.ReactNode
  hideMobileNav?: boolean
}

export function Nav({
  org,
  project,
  className,
  user,
  projects,
  rightExtras,
  hideMobileNav
}: NavProps) {
  const t = useTranslations('nav')

  return (
    <nav
      className={cn(
        'border-cg-bg-100 relative z-50 flex h-[60px] items-center justify-between border-b px-4 sm:px-8',
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[12px] sm:gap-2 sm:text-[13px]">
        <Link href="/" className="shrink-0">
          <Logo className="text-base sm:text-lg" />
        </Link>

        <div className="hidden items-center gap-1.5 md:flex sm:gap-2">
          {org && (
            <>
              <span className="text-cg-neutral-700 shrink-0">/</span>
              {project ? (
                <Link
                  href={`/orgs/${org.orgSlug}/projects`}
                  className="text-cg-neutral-300 min-w-0 max-w-[110px] truncate font-medium transition-colors hover:text-white sm:max-w-[200px]"
                >
                  {org.label}
                </Link>
              ) : (
                <span className="min-w-0 max-w-[160px] truncate font-semibold text-white sm:max-w-[260px]">
                  {org.label}
                </span>
              )}
            </>
          )}

          {project && (
            <>
              <span className="text-cg-neutral-700 shrink-0">/</span>
              <span className="min-w-0 max-w-[130px] truncate font-semibold text-white sm:max-w-[240px]">
                {project.label}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {!hideMobileNav && (
          <MobileNav org={org} project={project} projects={projects} />
        )}
        {rightExtras}
        <div className="hidden items-center gap-2 sm:gap-3 md:flex">
          <IconLink href="/" label={t('home')} external>
            <House size={15} strokeWidth={1.8} />
          </IconLink>
          <IconLink href="/docs" label={t('documentation')} external>
            <BookOpen size={15} strokeWidth={1.8} />
          </IconLink>
        </div>
        <LanguageSwitcher />
        <UserMenu initialUser={user} />
      </div>
    </nav>
  )
}

export default Nav
