'use client'

import { createContext, useContext } from 'react'
import type { Plan } from '@/shared/billing/plans'

type OrgPlanState = {
  plan: Plan
  earlyAccess: boolean
}

const OrgPlanContext = createContext<OrgPlanState>({
  plan: 'free',
  earlyAccess: false
})

type OrgPlanProviderProps = {
  plan: Plan
  earlyAccess?: boolean
  children: React.ReactNode
}

export function OrgPlanProvider({
  plan,
  earlyAccess = false,
  children
}: OrgPlanProviderProps) {
  return (
    <OrgPlanContext.Provider value={{ plan, earlyAccess }}>
      {children}
    </OrgPlanContext.Provider>
  )
}

export function useOrgPlan(): Plan {
  return useContext(OrgPlanContext).plan
}

export function useOrgEarlyAccess(): boolean {
  return useContext(OrgPlanContext).earlyAccess
}