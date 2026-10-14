import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { FastifyInstance } from 'fastify'

vi.mock('../../src/plugins/require-session.ts', () => ({
  requireSession: vi.fn(async (request: { userId: string; userEmail: string }) => {
    request.userId = 'test-user-id'
    request.userEmail = 'test@example.com'
  }),
}))

vi.mock('../../src/plugins/require-org-access.ts', () => ({
  requireOrgMember: vi.fn(async (request: { orgRole: string }) => {
    request.orgRole = 'OWNER'
  }),
  requireOrgOwner: vi.fn(async (request: { orgRole: string }) => {
    request.orgRole = 'OWNER'
  }),
  requireProjectAccess: vi.fn(
    async (request: { orgRole: string; projectRole: string }) => {
      request.orgRole = 'OWNER'
      request.projectRole = 'ADMIN'
    }
  ),
  requireProjectAdmin: vi.fn(
    async (request: { orgRole: string; projectRole: string }) => {
      request.orgRole = 'OWNER'
      request.projectRole = 'ADMIN'
    }
  ),
}))

vi.mock('../../src/db/orgs.ts', () => ({
  getOrgById: vi.fn(),
}))

vi.mock('../../src/db/environments.ts', () => ({
  getEnvironmentBySlug: vi.fn(),
}))

vi.mock('../../src/db/history.ts', () => ({
  listHistory: vi.fn(),
  insertHistory: vi.fn().mockResolvedValue(undefined),
  insertAuditLog: vi.fn().mockResolvedValue(undefined),
}))

import * as orgsDb from '../../src/db/orgs.ts'
import * as environmentsDb from '../../src/db/environments.ts'
import { listHistory } from '../../src/db/history.ts'
import historyRoutes from '../../src/routes/history.ts'
import {
  buildTestApp,
  TEST_ORG_ID,
  TEST_PROJECT_ID,
  TEST_ENV_ID,
} from '../helpers/build-app.ts'

const HISTORY_BASE = `/orgs/${TEST_ORG_ID}/projects/${TEST_PROJECT_ID}/history`

const mockOrg = (
  overrides: Partial<{ plan: string; earlyAccess: boolean }> = {}
) => ({
  id: TEST_ORG_ID,
  name: 'Test Org',
  slug: 'test-org',
  plan: 'free',
  earlyAccess: false,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
})

const mockHistoryEntry = {
  id: 'history-1',
  flagId: null,
  flagKey: 'test-flag',
  flagName: 'Test Flag',
  environmentSlug: 'production',
  action: 'toggled',
  actorEmail: 'test@example.com',
  createdAt: new Date('2024-01-01'),
}

describe('History routes', () => {
  let app: FastifyInstance

  beforeEach(async () => {
    vi.clearAllMocks()
    vi.mocked(orgsDb.getOrgById).mockResolvedValue(mockOrg() as any)
    app = await buildTestApp(async (fastify) => {
      await fastify.register(historyRoutes)
    })
  })

  afterEach(async () => {
    await app.close()
  })

  describe('GET /orgs/:orgId/projects/:projectId/history', () => {
    it('returns history passing a 7-day retention window for a free org', async () => {
      vi.mocked(orgsDb.getOrgById).mockResolvedValue(
        mockOrg({ plan: 'free', earlyAccess: false }) as any
      )
      vi.mocked(listHistory).mockResolvedValue({
        total: 1,
        data: [mockHistoryEntry],
      } as any)

      const response = await app.inject({ method: 'GET', url: HISTORY_BASE })

      expect(response.statusCode).toBe(200)
      expect(JSON.parse(response.body)).toEqual({
        total: 1,
        data: [expect.objectContaining({ id: 'history-1' })],
      })
      expect(vi.mocked(listHistory)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        expect.objectContaining({ historyRetentionDays: 7 })
      )
    })

    it('ends up with a 180-day retention window for a starter org', async () => {
      vi.mocked(orgsDb.getOrgById).mockResolvedValue(
        mockOrg({ plan: 'starter', earlyAccess: false }) as any
      )
      vi.mocked(listHistory).mockResolvedValue({ total: 0, data: [] } as any)

      const response = await app.inject({ method: 'GET', url: HISTORY_BASE })

      expect(response.statusCode).toBe(200)
      expect(vi.mocked(listHistory)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        expect.objectContaining({ historyRetentionDays: 180 })
      )
    })

    it('uses a 180-day window for an early-access org (starter limits)', async () => {
      vi.mocked(orgsDb.getOrgById).mockResolvedValue(
        mockOrg({ plan: 'free', earlyAccess: true }) as any
      )
      vi.mocked(listHistory).mockResolvedValue({ total: 0, data: [] } as any)

      const response = await app.inject({ method: 'GET', url: HISTORY_BASE })

      expect(response.statusCode).toBe(200)
      expect(vi.mocked(listHistory)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        expect.objectContaining({ historyRetentionDays: 180 })
      )
    })

    it('uses a 365-day retention window for an enterprise org', async () => {
      vi.mocked(orgsDb.getOrgById).mockResolvedValue(
        mockOrg({ plan: 'enterprise', earlyAccess: false }) as any
      )
      vi.mocked(listHistory).mockResolvedValue({ total: 0, data: [] } as any)

      const response = await app.inject({ method: 'GET', url: HISTORY_BASE })

      expect(response.statusCode).toBe(200)
      expect(vi.mocked(listHistory)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        expect.objectContaining({ historyRetentionDays: 365 })
      )
    })

    it('resolves environment and passes environmentId when environmentSlug is provided', async () => {
      vi.mocked(orgsDb.getOrgById).mockResolvedValue(mockOrg() as any)
      vi.mocked(environmentsDb.getEnvironmentBySlug).mockResolvedValue({
        id: TEST_ENV_ID,
      } as any)
      vi.mocked(listHistory).mockResolvedValue({ total: 0, data: [] } as any)

      const response = await app.inject({
        method: 'GET',
        url: `${HISTORY_BASE}?environmentSlug=production`,
      })

      expect(response.statusCode).toBe(200)
      expect(vi.mocked(environmentsDb.getEnvironmentBySlug)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        'production'
      )
      expect(vi.mocked(listHistory)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        expect.objectContaining({ environmentId: TEST_ENV_ID })
      )
    })

    it('forwards filters and pagination to listHistory', async () => {
      vi.mocked(orgsDb.getOrgById).mockResolvedValue(mockOrg() as any)
      vi.mocked(listHistory).mockResolvedValue({ total: 0, data: [] } as any)

      const response = await app.inject({
        method: 'GET',
        url: `${HISTORY_BASE}?flagId=${TEST_ENV_ID}&action=toggled&limit=10&offset=5`,
      })

      expect(response.statusCode).toBe(200)
      expect(vi.mocked(listHistory)).toHaveBeenCalledWith(
        TEST_PROJECT_ID,
        expect.objectContaining({
          flagId: TEST_ENV_ID,
          action: 'toggled',
          limit: 10,
          offset: 5,
          includeChanges: true,
        })
      )
    })
  })
})