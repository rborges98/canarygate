import { and, eq, inArray, lt } from 'drizzle-orm'
import type { FastifyBaseLogger } from 'fastify'
import { db } from '@canarygate/database/client'
import { history, orgs, projects } from '@canarygate/database/schema'
import { getPlanLimits, planForOrg } from '../billing/plans.ts'
import { historyRetentionCutoff } from '../db/history.ts'

const BATCH_SIZE = 5000
const MAX_BATCHES_PER_WINDOW = 20

export type HistoryRetentionResult = {
  deleted: number
  windows: Array<{ retentionDays: number; orgCount: number; deleted: number }>
}

export async function processHistoryRetention(
  log: FastifyBaseLogger
): Promise<HistoryRetentionResult> {
  const orgRows = await db
    .select({
      id: orgs.id,
      plan: orgs.plan,
      earlyAccess: orgs.earlyAccess
    })
    .from(orgs)

  const orgsByRetention = new Map<number, string[]>()
  for (const org of orgRows) {
    const retentionDays = getPlanLimits(planForOrg(org)).historyRetentionDays
    const orgIds = orgsByRetention.get(retentionDays) ?? []
    orgIds.push(org.id)
    orgsByRetention.set(retentionDays, orgIds)
  }

  let deleted = 0
  const windows: HistoryRetentionResult['windows'] = []

  for (const [retentionDays, orgIds] of orgsByRetention) {
    const cutoff = historyRetentionCutoff(retentionDays)
    let windowDeleted = 0

    for (let batch = 0; batch < MAX_BATCHES_PER_WINDOW; batch++) {
      const rows = await db
        .select({ id: history.id })
        .from(history)
        .innerJoin(projects, eq(projects.id, history.projectId))
        .where(
          and(
            inArray(projects.orgId, orgIds),
            lt(history.createdAt, cutoff)
          )
        )
        .limit(BATCH_SIZE)

      if (rows.length === 0) {
        break
      }

      const deletedRows = await db
        .delete(history)
        .where(inArray(history.id, rows.map((row) => row.id)))
        .returning()

      windowDeleted += deletedRows.length

      if (rows.length < BATCH_SIZE) {
        break
      }
    }

    deleted += windowDeleted
    windows.push({
      retentionDays,
      orgCount: orgIds.length,
      deleted: windowDeleted
    })
  }

  log.info(
    {
      scope: 'services.historyRetention',
      deleted,
      windows
    },
    'Processed history retention by plan'
  )

  return { deleted, windows }
}
