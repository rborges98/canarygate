import Link from 'next/link'
import { StatusPage } from '@/components/branding/status-page'
import { getSession } from '@/shared/auth'

export default async function NotFound() {
  const session = await getSession()

  return (
    <StatusPage
      code="404"
      badge="404 · Not found"
      title="This page slipped past the gate."
      description="The URL may be wrong, the resource may no longer exist, or you may need to sign in before opening this area."
      accent="red"
      user={session?.user ?? null}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/login"
          className="bg-cg-indigo-400 hover:bg-cg-indigo-300 rounded-lg px-5 py-3 text-[13px] font-semibold text-white transition-colors"
        >
          Go to login
        </Link>
        <Link
          href="/"
          className="border-cg-bg-100 text-cg-neutral-200 hover:bg-cg-white-200 rounded-lg border px-5 py-3 text-[13px] font-semibold transition-colors"
        >
          Back to home
        </Link>
      </div>
    </StatusPage>
  )
}