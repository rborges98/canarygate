import { OrgCard } from '@/components/org/org-card'
import { PlanGatedLink } from '@/components/billing/plan-gated-link'
import { Nav } from '@/components/branding/nav'
import { getOrgs } from '@/server/orgs/queries'
import { getSessionOrRedirect } from '@/shared/auth'

export default async function OrgsPage() {
  const session = await getSessionOrRedirect()
  const orgs = await getOrgs()

  const ownFreeOrgCount = orgs.filter(
    (org) => org.role === 'OWNER' && org.planTier === 'free'
  ).length
  const createOrgBlocked = ownFreeOrgCount >= 1

  return (
    <div className="bg-cg-bg-400 relative min-h-screen">
      <Nav user={session.user} />

      <div className="relative z-10 px-4 py-5 sm:px-8 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[20px] font-bold text-white">Organizations</h2>
            <p className="text-cg-neutral-400 mt-0.5 font-sans text-[12px]">
              Your workspaces
            </p>
          </div>
          <PlanGatedLink
            href="/orgs/new"
            blocked={createOrgBlocked}
            plan="free"
            featureLabel="organizations"
                description="Your first organization is free. Owning more organizations requires a paid (Starter/Enterprise) plan."
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 w-full rounded-lg px-4 py-2 text-center text-[12px] font-semibold text-white transition-colors sm:w-fit"
          >
            + New organization
          </PlanGatedLink>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {orgs.length === 0 ? (
            <div className="col-span-full flex flex-col items-center gap-3 py-20 text-center">
              <p className="text-cg-neutral-200 font-sans text-[14px] font-semibold">
                No organizations yet
              </p>
              <p className="text-cg-neutral-500 max-w-xs font-sans text-[12px] leading-relaxed">
                Organizations group your projects and members. Create your
                first organization to get started.
              </p>
              <PlanGatedLink
                href="/orgs/new"
                blocked={createOrgBlocked}
                plan="free"
                featureLabel="organizations"
            description="Your first organization is free. Owning more organizations requires a paid (Starter/Enterprise) plan."
                className="bg-cg-indigo-300 hover:bg-cg-indigo-400 mt-1 rounded-lg px-4 py-2 text-[12px] font-semibold text-white transition-colors"
              >
                + Create organization
              </PlanGatedLink>
            </div>
          ) : (
            orgs.map((org) => <OrgCard key={org.orgId} {...org} />)
          )}
        </div>
      </div>
    </div>
  )
}
