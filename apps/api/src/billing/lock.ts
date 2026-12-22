import type { FastifyBaseLogger } from 'fastify'
import { db } from '@canarygate/database/client'

type LockClient = {
  query: (query: string, values?: unknown[]) => Promise<unknown>
  release: () => void
}

type LockPool = {
  connect?: () => Promise<LockClient>
}

export async function withBillingLock<T>(
  key: string,
  fn: () => Promise<T>,
  log?: FastifyBaseLogger
): Promise<T> {
  const pool = (db as unknown as { $client?: LockPool }).$client
  if (!pool?.connect) {
    return fn()
  }

  const client = await pool.connect()
  const lockKey = `canarygate:billing:${key}`

  try {
    await client.query('select pg_advisory_lock(hashtext($1))', [lockKey])
    return await fn()
  } finally {
    try {
      await client.query('select pg_advisory_unlock(hashtext($1))', [lockKey])
    } catch (error) {
      log?.error(
        {
          err: error,
          scope: 'billing.lock.release',
          lockKey
        },
        'Failed to release billing advisory lock'
      )
    }
    client.release()
  }
}
