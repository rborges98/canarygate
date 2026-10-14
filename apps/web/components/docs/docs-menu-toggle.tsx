'use client'

import { Menu } from 'lucide-react'
import { setMenu } from 'nextra-theme-docs'

export function DocsMenuToggle() {
  return (
    <button
      type="button"
      onClick={() => setMenu((v) => !v)}
      aria-label="Open docs navigation"
      className="group flex h-9 w-9 items-center justify-center rounded-full border border-cg-bg-100 bg-cg-white-300/60 text-cg-neutral-300 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-cg-indigo-400/60 hover:bg-cg-indigo-400/10 hover:text-cg-neutral-100 md:hidden"
    >
      <Menu size={15} strokeWidth={1.8} />
    </button>
  )
}

export default DocsMenuToggle