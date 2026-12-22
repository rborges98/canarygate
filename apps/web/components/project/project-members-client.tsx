'use client'

import { useState, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { UserPlus } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { SearchInput } from '@/components/ui/search-input'
import { UserAvatar } from '@/components/ui/user-avatar'
import { cn } from '@/shared/utils'
import type { MemberItem } from '@/server/members/queries'
import { sendInvite } from '@/server/members/actions'
import { UpgradeModal } from '@/components/billing/upgrade-modal'
import { useOrgPlan } from '@/components/org/org-plan-context'
import { toast } from 'sonner'

type Props = {
  orgId: string
  projectId: string
  members: MemberItem[]
}

export function ProjectMembersClient({
  orgId,
  projectId,
  members: initialMembers
}: Props) {
  const t = useTranslations('members')
  const tc = useTranslations('common')
  const plan = useOrgPlan()
  const [members] = useState<MemberItem[]>(initialMembers)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'MEMBER' | 'ADMIN'>('MEMBER')
  const [inviting, setInviting] = useState(false)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const roleFilters = [
    { value: 'all', label: t('filters.all') },
    { value: 'owner', label: t('filters.owner') },
    { value: 'admin', label: t('filters.admin') },
    { value: 'member', label: t('filters.member') }
  ] as const

  const projectMembers = useMemo(() => {
    return members
      .filter(
        (m) => m.isOwner || m.projects.some((p) => p.projectId === projectId)
      )
      .filter((m) => {
        const matchesSearch = m.email
          .toLowerCase()
          .includes(search.toLowerCase())
        const role = m.isOwner
          ? 'owner'
          : (m.projects
              .find((p) => p.projectId === projectId)
              ?.role?.toLowerCase() ?? 'member')
        const matchesRole = roleFilter === 'all' || role === roleFilter
        return matchesSearch && matchesRole
      })
  }, [members, projectId, search, roleFilter])

  const handleSendInvite = async () => {
    if (!inviteEmail.trim()) {
      return
    }

    setInviting(true)
    const res = await sendInvite(orgId, {
      email: inviteEmail.trim(),
      orgRole: 'MEMBER',
      projectId,
      projectRole: inviteRole
    })
    setInviting(false)
    if (!res.ok) {
      if (res.code === 'plan_limit') {
        setInviteOpen(false)
        setUpgradeOpen(true)
        return
      }
      toast.error(res.message ?? t('errors.sendInvite'))
      return
    }
    setInviteEmail('')
    setInviteRole('MEMBER')
    setInviteOpen(false)
    toast.success(t('inviteSent'))
  }

  return (
    <div className="flex h-full flex-col px-4 py-4 sm:px-8 sm:py-6">
      <div className="mb-5 flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('searchMembers')}
          className="w-full lg:min-w-0"
        />
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {roleFilters.map((role) => (
            <button
              key={role.value}
              onClick={() => setRoleFilter(role.value)}
              className={cn(
                'rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors',
                roleFilter === role.value
                  ? 'border-cg-indigo-600 bg-cg-indigo-950 text-cg-indigo-100'
                  : 'border-cg-bg-100 text-cg-neutral-500 hover:text-cg-neutral-300'
              )}
            >
              {role.label}
            </button>
          ))}
          <button
            onClick={() => setInviteOpen(true)}
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition-colors md:h-9 md:w-auto md:px-4 md:py-2"
            aria-label={t('inviteToProject')}
          >
            <span className="md:hidden">
              <UserPlus size={16} strokeWidth={2} />
            </span>
            <span className="hidden text-[12px] font-semibold md:inline">
              + {t('inviteToProject')}
            </span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {projectMembers.map((member) => {
          const projectAccess = member.projects.find(
            (p) => p.projectId === projectId
          )
          const roleLabel = member.isOwner
            ? t('roles.owner')
            : projectAccess?.role === 'ADMIN'
              ? t('roles.admin')
              : t('roles.member')

          return (
            <div
              key={member.id}
              className="bg-cg-white-300 border-cg-bg-100 flex items-center gap-3 rounded-lg border px-4 py-3"
            >
              <UserAvatar
                initial={member.initial}
                variant={member.isOwner ? 'filled' : 'muted'}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[13px] font-semibold text-white">
                  {member.email}
                </p>
              </div>
              <Badge color="indigo">{roleLabel.toUpperCase()}</Badge>
            </div>
          )
        })}

        {projectMembers.length === 0 && (
          <div className="border-cg-bg-100 flex items-center justify-center rounded-lg border py-12">
            <p className="text-cg-neutral-600 font-mono text-[11px]">
              {t('noMembersYet')}
            </p>
          </div>
        )}
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)}>
        <div className="border-cg-bg-100 border-b px-6 pt-6 pb-4">
          <div className="flex items-start gap-3">
            <div className="border-cg-indigo-600 bg-cg-indigo-800 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
              <span className="text-[15px]">✉️</span>
            </div>
            <div>
              <h3 className="mb-1 text-[15px] font-bold text-white">
                {t('inviteToProject')}
              </h3>
              <p className="text-cg-neutral-300 text-[12px] leading-5">
                {t('inviteProjectDescription')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 px-6 py-4">
          <div>
            <label className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]">
              {t('email')}
            </label>
            <input
              type="email"
              className="border-cg-bg-100 bg-cg-bg-200 text-cg-neutral-100 focus:border-cg-indigo-300 w-full rounded-lg border px-3.5 py-2.5 text-[13px] transition-colors outline-none"
              placeholder="member@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]">
              {t('projectRole')}
            </label>
            <Select
              options={[
                { value: 'MEMBER', label: t('roles.member') },
                { value: 'ADMIN', label: t('roles.admin') }
              ]}
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as 'MEMBER' | 'ADMIN')
              }
            />
          </div>
        </div>

        <div className="flex gap-2 px-6 pb-6">
          <button
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 flex-1 rounded-lg py-2.5 text-[12px] font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            onClick={handleSendInvite}
            disabled={inviting || !inviteEmail.trim()}
          >
            {inviting ? t('sending') : t('sendInvite')}
          </button>
          <button
            className="border-cg-bg-100 bg-cg-bg-100 text-cg-neutral-300 flex-1 rounded-lg border py-2.5 text-[12px] transition-colors hover:text-white"
            onClick={() => setInviteOpen(false)}
          >
            {tc('cancel')}
          </button>
        </div>
      </Modal>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        plan={plan}
        featureLabel={t('teamMembers')}
      />
    </div>
  )
}
