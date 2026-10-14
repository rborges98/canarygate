import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { FastifyInstance } from 'fastify'

vi.mock('@canarygate/database/client', () => ({
  db: {
    query: {
      orgMembers: {
        findFirst: vi.fn(),
      },
    },
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn().mockResolvedValue([{ earlyAccess: false }]),
        })),
      })),
    })),
  },
}))

vi.mock('../../src/db/orgs.ts', () => ({
  listOrgsForUser: vi.fn(),
  createOrg: vi.fn(),
  getOrgBySlug: vi.fn(),
  getOrgById: vi.fn(),
  updateOrg: vi.fn(),
  deleteOrg: vi.fn(),
}))

vi.mock('../../src/billing/enforcement.ts', () => ({
  assertOrgCreationAllowed: vi.fn(),
}))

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

import { db } from '@canarygate/database/client'
import * as orgsDb from '../../src/db/orgs.ts'
import { assertOrgCreationAllowed } from '../../src/billing/enforcement.ts'
import orgsRoutes from '../../src/routes/orgs.ts'
import {
  buildTestApp,
  TEST_USER_ID,
  TEST_ORG_ID,
} from '../helpers/build-app.ts'

const mockOrg = {
  id: TEST_ORG_ID,
  name: 'Test Org',
  slug: 'test-org',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

describe('Orgs routes', () => {
  let app: FastifyInstance

  beforeEach(async () => {
    vi.clearAllMocks()
    vi.mocked(assertOrgCreationAllowed).mockResolvedValue({
      ok: true,
      plan: 'free',
    })
    app = await buildTestApp(async (fastify) => {
      await fastify.register(orgsRoutes)
    })
  })

  afterEach(async () => {
    await app.close()
  })

  describe('GET /orgs', () => {
    it('returns empty page when user has no orgs', async () => {
      vi.mocked(orgsDb.listOrgsForUser).mockResolvedValue({
        items: [],
        total: 0,
      } as any)

      const response = await app.inject({ method: 'GET', url: '/orgs' })

      expect(response.statusCode).toBe(200)
      expect(JSON.parse(response.body)).toEqual({
        items: [],
        total: 0,
        page: 1,
        pageSize: 50,
      })
    })

    it('returns list of orgs for authenticated user', async () => {
      const orgs = [
        {
          ...mockOrg,
          role: 'OWNER' as const,
          memberCount: 2,
          projectCount: 1,
        },
      ]
      vi.mocked(orgsDb.listOrgsForUser).mockResolvedValue({
        items: orgs,
        total: orgs.length,
      } as any)

      const response = await app.inject({ method: 'GET', url: '/orgs' })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body).toEqual(
        expect.objectContaining({ total: 1, page: 1, pageSize: 50 })
      )
      expect(body.items).toHaveLength(1)
      expect(body.items[0]).toMatchObject({
        id: TEST_ORG_ID,
        name: 'Test Org',
        slug: 'test-org',
      })
      expect(vi.mocked(orgsDb.listOrgsForUser)).toHaveBeenCalledWith(
        TEST_USER_ID,
        { page: 1, pageSize: 50 },
        expect.anything()
      )
    })

    it('passes page and pageSize query params to the db', async () => {
      vi.mocked(orgsDb.listOrgsForUser).mockResolvedValue({
        items: [{ ...mockOrg, role: 'OWNER' as const }],
        total: 23,
      } as any)

      const response = await app.inject({
        method: 'GET',
        url: '/orgs?page=3&pageSize=10',
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body).toEqual(
        expect.objectContaining({ total: 23, page: 3, pageSize: 10 })
      )
      expect(body.items).toHaveLength(1)
      expect(vi.mocked(orgsDb.listOrgsForUser)).toHaveBeenCalledWith(
        TEST_USER_ID,
        { page: 3, pageSize: 10 },
        expect.anything()
      )
    })

    it('returns 400 for page below the minimum', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/orgs?page=0',
      })

      expect(response.statusCode).toBe(400)
    })

    it('returns 400 for pageSize above the maximum', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/orgs?pageSize=101',
      })

      expect(response.statusCode).toBe(400)
    })
  })

  describe('POST /orgs', () => {
    it('creates an org with valid body and returns 201', async () => {
      vi.mocked(orgsDb.createOrg).mockResolvedValue(mockOrg as any)

      const response = await app.inject({
        method: 'POST',
        url: '/orgs',
        payload: { name: 'Test Org', slug: 'test-org' },
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body).toMatchObject({ id: TEST_ORG_ID, name: 'Test Org', slug: 'test-org' })
      expect(vi.mocked(orgsDb.createOrg)).toHaveBeenCalledWith(
        { name: 'Test Org', slug: 'test-org' },
        TEST_USER_ID,
        'free',
        false,
        expect.anything()
      )
    })

    it('returns 403 when the user reached the owned orgs limit', async () => {
      vi.mocked(assertOrgCreationAllowed).mockResolvedValue({
        ok: false,
        message: 'You can only own 1 free org. Create a paid (Starter/Enterprise) org to exceed this limit.',
      })

      const response = await app.inject({
        method: 'POST',
        url: '/orgs',
        payload: { name: 'Test Org', slug: 'test-org' },
      })

      expect(response.statusCode).toBe(403)
      expect(JSON.parse(response.body).message).toContain('only own 1 free org')
      expect(vi.mocked(orgsDb.createOrg)).not.toHaveBeenCalled()
    })

    it('returns 409 when slug already exists (unique violation)', async () => {
      vi.mocked(orgsDb.createOrg).mockRejectedValue({
        code: '23505',
        message: 'duplicate key value violates unique constraint',
      })

      const response = await app.inject({
        method: 'POST',
        url: '/orgs',
        payload: { name: 'Test Org', slug: 'test-org' },
      })

      expect(response.statusCode).toBe(409)
      expect(JSON.parse(response.body).message).toContain('already exists')
    })

    it('returns 400 when name is missing', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orgs',
        payload: { slug: 'test-org' },
      })

      expect(response.statusCode).toBe(400)
    })

    it('returns 400 when slug is missing', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orgs',
        payload: { name: 'Test Org' },
      })

      expect(response.statusCode).toBe(400)
    })

    it('returns 400 when slug has invalid format', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orgs',
        payload: { name: 'Test Org', slug: 'Invalid Slug!' },
      })

      expect(response.statusCode).toBe(400)
    })
  })

  describe('GET /orgs/slug/:slug', () => {
    it('returns org when slug exists and user is a member', async () => {
      vi.mocked(orgsDb.getOrgBySlug).mockResolvedValue(mockOrg as any)
      vi.mocked(db.query.orgMembers.findFirst).mockResolvedValue({
        id: 'member-1',
      } as any)

      const response = await app.inject({
        method: 'GET',
        url: '/orgs/slug/test-org',
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body).toMatchObject({ id: TEST_ORG_ID, slug: 'test-org' })
    })

    it('returns 404 when slug does not exist', async () => {
      vi.mocked(orgsDb.getOrgBySlug).mockResolvedValue(null)

      const response = await app.inject({
        method: 'GET',
        url: '/orgs/slug/nonexistent',
      })

      expect(response.statusCode).toBe(404)
    })

    it('returns 404 when user is not a member of the org', async () => {
      vi.mocked(orgsDb.getOrgBySlug).mockResolvedValue(mockOrg as any)
      vi.mocked(db.query.orgMembers.findFirst).mockResolvedValue(undefined)

      const response = await app.inject({
        method: 'GET',
        url: '/orgs/slug/test-org',
      })

      expect(response.statusCode).toBe(404)
    })
  })
})
