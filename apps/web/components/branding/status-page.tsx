import React from 'react'
import { cn } from '@/shared/utils'
import { Nav } from '@/components/branding/nav'
import type { SessionUser } from '@/shared/auth'

type Accent = 'red' | 'amber' | 'indigo'

const ACCENTS: Record<Accent, { codeTint: string; badge: string }> = {
  red: {
    codeTint: 'text-cg-red-100/15',
    badge: 'border-cg-red-200 bg-cg-red-300 text-cg-red-100'
  },
  amber: {
    codeTint: 'text-cg-yellow-200/15',
    badge: 'border-cg-yellow-400 bg-cg-yellow-400 text-cg-yellow-100'
  },
  indigo: {
    codeTint: 'text-cg-indigo-300/15',
    badge: 'border-cg-indigo-600 bg-cg-indigo-950 text-cg-indigo-100'
  }
}

type StatusPageProps = {
  code: string
  badge: string
  title: string
  description: string
  accent?: Accent
  user?: SessionUser | null
  children?: React.ReactNode
}

export function StatusPage({
  code,
  badge,
  title,
  description,
  accent = 'indigo',
  user = null,
  children
}: StatusPageProps) {
  const a = ACCENTS[accent]

  return (
    <div className="bg-cg-bg-400 relative flex min-h-screen flex-col overflow-hidden">
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center justify-center',
          a.codeTint
        )}
      >
        <span className="animate-[cg-float_8s_ease-in-out_infinite] select-none font-mono text-[clamp(140px,30vw,240px)] leading-none font-extrabold tracking-tighter blur-[2px]">
          {code}
        </span>
      </div>

      <Nav user={user} />

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10 md:px-12 md:py-14">
        <div className="animate-in fade-in-0 slide-in-from-bottom-2 w-full max-w-2xl duration-700 ease-out">
          <div className="border-cg-bg-100 bg-cg-white-300/60 relative overflow-hidden rounded-3xl border p-8 text-center backdrop-blur-sm md:p-10">
            <span
              className={cn(
                'animate-in fade-in-0 mb-5 inline-flex rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.18em] uppercase',
                a.badge,
                '[animation-delay:80ms]'
              )}
            >
              {badge}
            </span>

            <h1 className="animate-in fade-in-0 mb-3 text-[28px] font-extrabold tracking-tight text-white md:text-[34px] [animation-delay:160ms]">
              {title}
            </h1>

            <p className="animate-in fade-in-0 text-cg-neutral-300 mx-auto mb-8 max-w-lg text-[13px] leading-6 md:text-[14px] [animation-delay:240ms]">
              {description}
            </p>

            <div className="animate-in fade-in-0 [animation-delay:360ms]">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}