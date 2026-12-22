'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { acceptInvite, declineInvite } from '@/server/members/actions'

interface Props {
  token: string
}

export function InviteActions({ token }: Props) {
  const t = useTranslations('auth')
  const router = useRouter()
  const [loading, setLoading] = useState<'accept' | 'decline' | null>(null)

  const handleAccept = async () => {
    setLoading('accept')
    const res = await acceptInvite(token)
    setLoading(null)
    if (!res.ok) {
      toast.error(res.message ?? t('invite.acceptError'))
      return
    }
    router.push('/orgs')
  }

  const handleDecline = async () => {
    setLoading('decline')
    const res = await declineInvite(token)
    setLoading(null)
    if (!res.ok) {
      toast.error(res.message ?? t('invite.declineError'))
      return
    }
    router.push('/login')
  }

  return (
    <>
      <button
        onClick={handleAccept}
        disabled={!!loading}
        className="bg-cg-indigo-400 hover:bg-cg-indigo-300 mb-2 w-full rounded-lg py-3 text-[13px] font-semibold disabled:opacity-50"
      >
        {loading === 'accept' ? t('invite.accepting') : t('invite.accept')}
      </button>
      <button
        onClick={handleDecline}
        disabled={!!loading}
        className="border-cg-indigo-400 w-full rounded-lg border py-3 text-[12px] disabled:opacity-50"
      >
        {loading === 'decline' ? t('invite.declining') : t('invite.decline')}
      </button>
    </>
  )
}
