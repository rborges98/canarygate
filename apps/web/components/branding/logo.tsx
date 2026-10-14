import { cn } from '@/shared/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'group inline-flex items-baseline text-lg font-bold text-white',
        className
      )}
    >
      <span className="inline-block origin-bottom-left transition-transform duration-300 ease-out group-hover:-rotate-[14deg] group-hover:translate-x-0.5">
        Canary
      </span>
      <span className="text-cg-indigo-300 inline-block origin-bottom-right transition-transform duration-300 ease-out group-hover:rotate-[14deg] group-hover:-translate-x-0.5">
        Gate
      </span>
    </div>
  )
}

export default Logo
