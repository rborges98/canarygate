import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Logo } from '@/components/branding/logo'

export function LandingFooter() {
  const t = useTranslations('home')

  return (
    <footer className="border-cg-bg-100 bg-background border-t">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-3">
            <Logo />
            <p className="text-cg-neutral-400 max-w-xs text-sm">
              {t('footer.tagline')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div className="flex flex-col gap-3">
              <span className="text-cg-neutral-500 text-xs font-semibold tracking-wider uppercase">
                {t('footer.product')}
              </span>
              <Link
                href="/docs"
                className="text-cg-neutral-400 hover:text-cg-neutral-100 text-sm transition-colors"
              >
                {t('footer.documentation')}
              </Link>
              <Link
                href="/docs/getting-started/quickstart"
                className="text-cg-neutral-400 hover:text-cg-neutral-100 text-sm transition-colors"
              >
                {t('footer.quickstart')}
              </Link>
              <Link
                href="/docs/sdk/javascript"
                className="text-cg-neutral-400 hover:text-cg-neutral-100 text-sm transition-colors"
              >
                {t('footer.sdk')}
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-cg-neutral-500 text-xs font-semibold tracking-wider uppercase">
                {t('footer.company')}
              </span>
              <Link
                href="/login"
                className="text-cg-neutral-400 hover:text-cg-neutral-100 text-sm transition-colors"
              >
                {t('footer.signUp')}
              </Link>
            </div>
            <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
              <span className="text-cg-neutral-500 text-xs font-semibold tracking-wider uppercase">
                {t('footer.resources')}
              </span>
              <Link
                href="/docs/api-reference"
                className="text-cg-neutral-400 hover:text-cg-neutral-100 text-sm transition-colors"
              >
                {t('footer.apiReference')}
              </Link>
              <Link
                href="/docs/concepts"
                className="text-cg-neutral-400 hover:text-cg-neutral-100 text-sm transition-colors"
              >
                {t('footer.concepts')}
              </Link>
            </div>
          </div>
        </div>
        <div className="border-cg-bg-100 mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <p className="text-cg-neutral-600 text-xs">
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="text-cg-neutral-600 hover:text-cg-neutral-400 text-xs transition-colors"
            >
              {t('footer.privacy')}
            </Link>
            <Link
              href="/terms"
              className="text-cg-neutral-600 hover:text-cg-neutral-400 text-xs transition-colors"
            >
              {t('footer.terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
