import { useTranslations } from 'next-intl'
import { cn } from '@/shared/utils'
import { Link } from '@/i18n/navigation'

type LoginButtonProps = {
  children?: React.ReactNode
  href?: string
  className?: string
}

export function LoginButton({
  children,
  href = '/login',
  className
}: LoginButtonProps) {
  const t = useTranslations('nav')

  return (
    <Link
      href={href}
      className={cn(
        'bg-cg-indigo-400 hover:bg-cg-indigo-300 focus-visible:ring-cg-indigo-300 hover:shadow-[0_8px_20px_-6px_rgba(99,102,241,0.55)] inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-white no-underline transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] focus-visible:ring-2 focus-visible:outline-none active:translate-y-0 active:scale-95',
        className
      )}
    >
      {children ?? t('signIn')}
    </Link>
  )
}
