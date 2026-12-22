'use client'

import { useEffect, useRef, useState } from 'react'
import { LogOut, MonitorSmartphone } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { useRouter } from '@/i18n/navigation'
import { signOut } from '@/services/auth/client'
import { revokeAllSessions } from '@/server/auth/actions'
import { LoginButton } from '@/components/branding/login-button'
import type { SessionUser } from '@/shared/auth'

type UserMenuProps = {
  initialUser?: SessionUser | null
}

export function UserMenu({ initialUser }: UserMenuProps) {
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)
  const [isSignOutAllPending, setIsSignOutAllPending] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const email = initialUser?.email ?? ''
  const initial = (email[0] ?? '?').toUpperCase()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  async function handleSignOut() {
    await signOut()
    router.push('/login')
  }

  async function handleSignOutAllDevices() {
    if (isSignOutAllPending) {
      return
    }

    setIsSignOutAllPending(true)
    const res = await revokeAllSessions()

    if (!res.ok) {
      setIsSignOutAllPending(false)
      toast.error(res.message ?? t('failedSignOutAll'))
      return
    }

    toast.success(t('signedOutAllDevices'))
    await signOut()
    router.push('/login')
  }

  return (
    <div ref={ref} className="relative">
      {email ? (
        <>
          <button
            onClick={() => setOpen((v) => !v)}
            className="group flex h-9 w-9 items-center justify-center rounded-full bg-cg-indigo-400 text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:bg-cg-indigo-300 focus-visible:ring-cg-indigo-300 focus-visible:ring-2 focus-visible:outline-none"
            aria-label={t('userMenu')}
          >
            <span className="font-mono text-[12px] font-bold transition-transform duration-300 group-hover:scale-110">
              {initial}
            </span>
          </button>
        </>
      ) : (
        <LoginButton />
      )}

      {open && (
        <>
          <div
            className="absolute right-3.5 z-101"
            style={{
              top: 'calc(100% + 7px)',
              width: '10px',
              height: '10px',
              transform: 'rotate(45deg)',
              backgroundColor: '#141414',
              borderTop: '1px solid #1a1a1a',
              borderLeft: '1px solid #1a1a1a'
            }}
          />
          <div
            className="absolute right-0 z-100 w-52 rounded-xl border"
            style={{
              top: 'calc(100% + 12px)',
              backgroundColor: '#141414',
              borderColor: '#1a1a1a',
              boxShadow: '0 8px 24px #000'
            }}
          >
            <div
              className="border-b px-4 py-3"
              style={{ borderColor: '#1a1a1a' }}
            >
              <p className="text-cg-neutral-500 truncate font-sans text-[11px]">
                {email}
              </p>
            </div>
            <div className="p-1.5">
              <button
                onClick={handleSignOut}
                className="text-cg-neutral-300 hover:bg-cg-bg-100 hover:text-cg-red-100 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-sans text-[12px] transition-colors"
              >
                <LogOut size={13} />
                {t('signOut')}
              </button>
              <button
                onClick={handleSignOutAllDevices}
                disabled={isSignOutAllPending}
                className="text-cg-neutral-300 hover:bg-cg-bg-100 hover:text-cg-red-100 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-sans text-[12px] transition-colors disabled:opacity-50"
              >
                <MonitorSmartphone size={13} />
                {isSignOutAllPending ? t('signingOut') : t('signOutAllDevices')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default UserMenu
