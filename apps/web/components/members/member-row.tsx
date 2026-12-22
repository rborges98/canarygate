import { useTranslations } from 'next-intl'
import { cn } from '@/shared/utils'
import { Badge } from '@/components/ui/badge'
import { UserAvatar } from '@/components/ui/user-avatar'
import type { Member } from './types'

type MemberRowProps = {
  member: Member
  isSelected: boolean
  onSelect: () => void
}

export function MemberRow({ member, isSelected, onSelect }: MemberRowProps) {
  const t = useTranslations('members')

  return (
    <button
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
        isSelected
          ? 'bg-cg-indigo-950 border-cg-indigo-600'
          : 'bg-cg-white-300 border-cg-bg-100 hover:border-cg-indigo-800 hover:bg-cg-white-200'
      )}
    >
      <UserAvatar
        initial={member.initial}
        variant={member.isOwner ? 'filled' : 'muted'}
        size="md"
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-white">
          {member.email}
        </p>
        <p className="text-cg-neutral-500 truncate font-mono text-[11px]">
          {member.isOwner
            ? t('roles.owner')
            : member.projects.length === 0
              ? t('noProjects')
              : t('projectCount', { count: member.projects.length })}
        </p>
      </div>

      {member.isOwner && (
        <Badge color="indigo">{t('roles.owner').toUpperCase()}</Badge>
      )}
    </button>
  )
}
