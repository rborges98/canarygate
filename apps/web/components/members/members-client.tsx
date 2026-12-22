'use client'

import { useState, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { UserPlus } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { SearchInput } from '@/components/ui/search-input'
import { MemberRow } from '@/components/members/member-row'
import { OwnerDetail } from '@/components/members/owner-detail'
import { MemberDetail } from '@/components/members/member-detail'
import type { Member } from '@/components/members/types'
import { makeOwner, removeMember, sendInvite } from '@/server/members/actions'
import { UpgradeModal } from '@/components/billing/upgrade-modal'
import { useOrgPlan } from '@/components/org/org-plan-context'
import { PLAN_LIMITS } from '@/shared/billing/plans'
import { toast } from 'sonner'

interface Props {
  orgId: string
  members: Member[]
  availableProjects: { projectId: string; name: string }[]
}

export function MembersClient({
  orgId,
  members: initialMembers,
  availableProjects
}: Props) {
  const t = useTranslations('members')
  const tc = useTranslations('common')
  const plan = useOrgPlan()
  const [members, setMembers] = useState<Member[]>(initialMembers)
  const [selectedId, setSelectedId] = useState<string>(
    initialMembers[0]?.id ?? ''
  )
  const [makeOwnerTarget, setMakeOwnerTarget] = useState<Member | null>(null)
  const [removeTarget, setRemoveTarget] = useState<Member | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'MEMBER' | 'OWNER'>('MEMBER')
  const [inviting, setInviting] = useState(false)
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')

  const maxMembers = PLAN_LIMITS[plan].maxMembersPerOrg
  const atMemberLimit = members.length >= maxMembers

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch = m.email.toLowerCase().includes(search.toLowerCase())
      const matchesProject =
        projectFilter === 'all' ||
        m.isOwner ||
        m.projects.some((p) => p.projectId === projectFilter)
      return matchesSearch && matchesProject
    })
  }, [members, search, projectFilter])

  const selected =
    filteredMembers.find((m) => m.id === selectedId) ?? filteredMembers[0]

  const confirmMakeOwner = async () => {
    if (!makeOwnerTarget) {
      return
    }

    const res = await makeOwner(orgId, makeOwnerTarget.id)
    if (!res.ok) {
      toast.error(res.message ?? t('errors.makeOwner'))
      setMakeOwnerTarget(null)
      return
    }
    setMembers((prev) =>
      prev.map((m) =>
        m.id === makeOwnerTarget.id ? { ...m, isOwner: true } : m
      )
    )
    toast.success(t('memberNowOwner'))
    setMakeOwnerTarget(null)
  }

  const confirmRemove = async () => {
    if (!removeTarget) {
      return
    }

    const res = await removeMember(orgId, removeTarget.id)
    if (!res.ok) {
      toast.error(res.message ?? t('errors.removeMember'))
      setRemoveTarget(null)
      return
    }
    const remaining = members.filter((m) => m.id !== removeTarget.id)
    setMembers(remaining)
    setSelectedId(remaining[0]?.id ?? '')
    toast.success(t('memberRemoved'))
    setRemoveTarget(null)
  }

  const handleSendInvite = async () => {
    if (!inviteEmail.trim()) {
      return
    }

    setInviting(true)
    const res = await sendInvite(orgId, {
      email: inviteEmail.trim(),
      orgRole: inviteRole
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
      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('searchMembers')}
          className="w-full lg:min-w-0"
        />
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <Select
            variant="compact"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            options={[
              { value: 'all', label: t('allProjects') },
              ...availableProjects.map((p) => ({
                value: p.projectId,
                label: p.name
              }))
            ]}
            className="w-auto"
          />
          {!atMemberLimit ? (
          <button
            onClick={() => setInviteOpen(true)}
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition-colors md:h-9 md:w-auto md:px-4 md:py-2"
            aria-label={t('inviteMember')}
          >
            <span className="md:hidden">
              <UserPlus size={16} strokeWidth={2} />
            </span>
            <span className="hidden text-[12px] font-semibold md:inline">
              + {t('inviteMember')}
            </span>
          </button>
        ) : (
          <div className="ml-auto flex items-center gap-3">
            <span className="text-cg-neutral-500 font-mono text-[11px]">
              {t('membersCountLimit', {
                current: members.length,
                max: maxMembers
              })}
            </span>
            <button
              onClick={() => setUpgradeOpen(true)}
              className="border-cg-yellow-300/40 text-cg-yellow-200 hover:bg-cg-yellow-300/10 rounded-lg border px-4 py-2 text-[12px] font-semibold transition-colors"
            >
              {t('upgradeForMore')}
            </button>
          </div>
        )}
        </div>
      </div>

      <div className="flex flex-col gap-3 md:min-h-0 md:flex-1 md:flex-row">
        <div className="flex flex-col gap-1.5 overflow-y-auto md:shrink-0 md:basis-1/2">
          {filteredMembers.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isSelected={selectedId === member.id}
              onSelect={() => setSelectedId(member.id)}
            />
          ))}
        </div>

        <div className="border-cg-bg-100 bg-cg-white-300 h-fit flex-1 overflow-y-auto rounded-xl border p-5">
          {selected ? (
            selected.isOwner ? (
              <OwnerDetail member={selected} />
            ) : (
              <MemberDetail
                key={selected.id}
                orgId={orgId}
                member={selected}
                availableProjects={availableProjects}
                onMakeOwner={() => setMakeOwnerTarget(selected)}
                onRemoveFromOrg={() => setRemoveTarget(selected)}
              />
            )
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-cg-neutral-600 font-sans text-[11px]">
                {t('selectMember')}
              </p>
            </div>
          )}
        </div>
      </div>

      <Modal open={!!makeOwnerTarget} onClose={() => setMakeOwnerTarget(null)}>
        <div className="border-cg-bg-100 border-b px-6 pt-6 pb-4">
          <div className="flex items-start gap-3">
            <div className="border-cg-indigo-600 bg-cg-indigo-800 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
              <span className="text-[15px]">👑</span>
            </div>
            <div>
              <h3 className="mb-1 text-[15px] font-bold text-white">
                {t('makeOwnerQuestion')}
              </h3>
              <p className="text-cg-neutral-300 text-[12px] leading-5">
                {t.rich('makeOwnerDescription', {
                  email: makeOwnerTarget?.email ?? '',
                  strong: (chunks) => (
                    <span className="font-medium text-white">{chunks}</span>
                  )
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4">
          <p className="text-cg-neutral-400 mb-3 text-[11px]">
            {t('makeOwnerPowersIntro')}
          </p>
          <div className="mb-4 flex flex-col gap-2">
            {[
              t('powers.accessAllProjects'),
              t('powers.inviteRemove'),
              t('powers.changeSettings'),
              t('powers.deleteOrg')
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <div className="bg-cg-indigo-200 h-1.5 w-1.5 shrink-0 rounded-full" />
                <span className="text-cg-neutral-300 text-[12px]">{item}</span>
              </div>
            ))}
          </div>
          <div className="border-cg-indigo-800 bg-cg-indigo-950 text-cg-indigo-200 rounded-lg border px-3 py-2 font-sans text-[11px]">
            {t('makeOwnerRemain')}
          </div>
        </div>

        <div className="flex gap-2 px-6 pb-6">
          <button
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 flex-1 rounded-lg py-2.5 text-[12px] font-semibold text-white transition-colors"
            onClick={confirmMakeOwner}
          >
            {tc('confirm')}
          </button>
          <button
            className="border-cg-bg-100 bg-cg-bg-100 text-cg-neutral-300 flex-1 rounded-lg border py-2.5 text-[12px] transition-colors hover:text-white"
            onClick={() => setMakeOwnerTarget(null)}
          >
            {tc('cancel')}
          </button>
        </div>
      </Modal>

      <Modal open={!!removeTarget} onClose={() => setRemoveTarget(null)}>
        <div className="border-cg-bg-100 border-b px-6 pt-6 pb-4">
          <div className="flex items-start gap-3">
            <div className="border-cg-red-200 bg-cg-red-300 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
              <span className="text-[15px]">🗑</span>
            </div>
            <div>
              <h3 className="mb-1 text-[15px] font-bold text-white">
                {t('removeMemberQuestion')}
              </h3>
              <p className="text-cg-neutral-300 text-[12px] leading-5">
                {t.rich('removeMemberDescription', {
                  email: removeTarget?.email ?? '',
                  strong: (chunks) => (
                    <span className="font-medium text-white">{chunks}</span>
                  )
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-6 py-6">
          <button
            className="bg-cg-red-300 border-cg-red-200 text-cg-red-100 flex-1 rounded-lg border py-2.5 text-[12px] font-semibold transition-colors hover:bg-[rgba(239,68,68,0.18)]"
            onClick={confirmRemove}
          >
            {t('remove')}
          </button>
          <button
            className="border-cg-bg-100 bg-cg-bg-100 text-cg-neutral-300 flex-1 rounded-lg border py-2.5 text-[12px] transition-colors hover:text-white"
            onClick={() => setRemoveTarget(null)}
          >
            {tc('cancel')}
          </button>
        </div>
      </Modal>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)}>
        <div className="border-cg-bg-100 border-b px-6 pt-6 pb-4">
          <div className="flex items-start gap-3">
            <div className="border-cg-indigo-600 bg-cg-indigo-800 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
              <span className="text-[15px]">✉️</span>
            </div>
            <div>
              <h3 className="mb-1 text-[15px] font-bold text-white">
                {t('inviteMember')}
              </h3>
              <p className="text-cg-neutral-300 text-[12px] leading-5">
                {t('inviteDescription')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 px-6 py-4">
          <div>
            <label
              htmlFor="invite-email"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('email')}
            </label>
            <input
              id="invite-email"
              type="email"
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-100 focus:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 w-full rounded-lg border px-3.5 py-2.5 text-[13px] transition-colors outline-none focus-visible:ring-2"
              placeholder="member@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="invite-org-role"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('orgRole')}
            </label>
            <Select
              id="invite-org-role"
              options={[
                { value: 'MEMBER', label: t('roles.member') },
                { value: 'OWNER', label: t('roles.owner') }
              ]}
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as 'MEMBER' | 'OWNER')
              }
            />
          </div>
        </div>

        <div className="flex gap-2 px-6 pb-6">
          <button
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 disabled:bg-cg-white-200 disabled:text-cg-neutral-500 flex-1 rounded-lg py-2.5 text-[12px] font-semibold text-white transition-colors disabled:cursor-not-allowed"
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
