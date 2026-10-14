'use client'

import { createContext, useContext } from 'react'
import type { Plan } from '@/shared/billing/plans'

const OrgPlanContext = createContext<Plan>('free')

type OrgPlanProviderProps = {
  plan: Plan
  children: React.ReactNode
}

export function OrgPlanProvider({ plan, children }: OrgPlanProviderProps) {
  return (
    <OrgPlanContext.Provider value={plan}>{children}</OrgPlanContext.Provider>
  )
}

export function useOrgPlan(): Plan {
  return useContext(OrgPlanContext)
}