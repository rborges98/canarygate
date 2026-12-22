import { Link } from '@/i18n/navigation'
import { cn } from '@/shared/utils'

type IconLinkProps = {
  href: string
  label: string
  className?: string
  external?: boolean
  children: React.ReactNode
}

export function IconLink({
  href,
  label,
  className,
  external = false,
  children
}: IconLinkProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'border-cg-bg-100 bg-cg-white-300/60 text-cg-neutral-300 hover:border-cg-indigo-400/60 hover:bg-cg-indigo-400/10 hover:text-cg-neutral-100 group flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 focus-visible:ring-cg-indigo-300 focus-visible:ring-2 focus-visible:outline-none',
        className
      )}
    >
      <span className="transition-transform duration-300 group-hover:scale-110">
        {children}
      </span>
    </Link>
  )
}

export default IconLink