'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { StatusPage } from '@/components/branding/status-page'
import { getErrorCopy } from '@/shared/error-copy'

type Props = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function OrgsError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const copy = getErrorCopy(error)

  return (
    <StatusPage
      code="500"
      badge={copy.badge}
      title={copy.title}
      description={copy.description}
      accent="amber"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => reset()}
          className="bg-cg-indigo-400 hover:bg-cg-indigo-300 rounded-lg px-5 py-3 text-[13px] font-semibold text-white transition-colors"
        >
          Try again
        </button>
        <Link
          href="/orgs"
          className="border-cg-bg-100 text-cg-neutral-200 hover:bg-cg-white-200 rounded-lg border px-5 py-3 text-[13px] font-semibold transition-colors"
        >
          Go to organizations
        </Link>
      </div>
    </StatusPage>
  )
}