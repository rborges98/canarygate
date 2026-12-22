import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { cn } from '@/shared/utils'
import { PLAN_LABELS, type Plan } from '@/shared/billing/plans'

type OrgCardProps = {
  orgSlug: string
  initial: string
  name: string
  plan: Plan
  role: 'OWNER' | 'MEMBER'
  projects: number
  members: number
}

export async function OrgCard({
  orgSlug,
  initial,
  name,
  plan,
  role,
  projects,
  members
}: OrgCardProps) {
  const t = await getTranslations('orgs')
  const isOwner = role === 'OWNER'
  const roleKey = isOwner ? 'card.role.owner' : 'card.role.member'

  return (
    <Link href={`/orgs/${orgSlug}/projects`}>
      <div className="border-cg-bg-100 bg-cg-white-200 hover:border-cg-indigo-600 hover:bg-cg-indigo-950 group cursor-pointer rounded-xl border p-4 transition-all">
        <div className="mb-3 flex items-center gap-3">
          <div
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-lg text-[14px] font-bold transition-transform group-hover:scale-105',
              isOwner
                ? 'bg-cg-indigo-950 text-cg-indigo-100'
                : 'bg-cg-bg-100 text-cg-neutral-400'
            )}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="group-hover:text-cg-indigo-100 truncate text-[13px] font-semibold text-white">
                {name}
              </span>
              <span className="border-cg-bg-100 bg-cg-bg-100 text-cg-neutral-400 shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide uppercase">
                {PLAN_LABELS[plan]}
              </span>
            </div>
            <div className="text-cg-neutral-400 font-mono text-[10px]">
              {t(roleKey)}
            </div>
          </div>
        </div>
        <div className="text-cg-neutral-500 flex flex-wrap items-center gap-x-2 font-sans text-[11px]">
          <span>{projects}</span>
          <span>{t('card.projectCount', { count: projects })}</span>
          <span>•</span>
          <span>{members}</span>
          <span>{t('card.memberCount', { count: members })}</span>
        </div>
      </div>
    </Link>
  )
}

export default OrgCard
