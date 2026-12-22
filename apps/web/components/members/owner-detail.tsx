import { useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { UserAvatar } from '@/components/ui/user-avatar'
import type { Member } from './types'

export function OwnerDetail({ member }: { member: Member }) {
  const t = useTranslations('members')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <UserAvatar initial={member.initial} variant="filled" size="lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15px] font-bold text-white">{member.email}</p>
            <Badge color="indigo">{t('roles.owner').toUpperCase()}</Badge>
          </div>
        </div>
      </div>

      <div className="border-cg-indigo-800 bg-cg-indigo-950 rounded-xl border p-4">
        <p className="text-cg-neutral-400 mb-3 font-sans text-[11px] tracking-wider uppercase">
          {t('ownerPermissions')}
        </p>
        <div className="flex flex-col gap-2">
          {[
            t('powers.accessAllProjects'),
            t('powers.inviteRemove'),
            t('powers.changeSettings'),
            t('powers.deleteOrg')
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5">
              <div className="bg-cg-indigo-200 h-1.5 w-1.5 shrink-0 rounded-full" />
              <span className="text-cg-neutral-300 text-[12px]">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-cg-neutral-500 font-sans text-[11px]">
        {t('multipleOwners')}
      </p>
    </div>
  )
}
