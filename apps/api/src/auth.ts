import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@canarygate/database/client'
import {
  users,
  sessions,
  accounts,
  verifications
} from '@canarygate/database/schema'
import { getRequiredEnv, getRequiredUrl, IS_PRODUCTION } from './utils/env.ts'

const API_BASE_URL = getRequiredUrl(
  'API_URL',
  'http://localhost:3001',
  'api auth'
)
const WEB_BASE_URL = getRequiredUrl(
  'WEB_URL',
  'http://localhost:3000',
  'api auth'
)
const BETTER_AUTH_SECRET = getRequiredEnv('BETTER_AUTH_SECRET', 'api auth')

if (
  IS_PRODUCTION &&
  (BETTER_AUTH_SECRET.length < 32 ||
    BETTER_AUTH_SECRET === 'local-dev-secret-change-me-32chars-min!' ||
    /placeholder/i.test(BETTER_AUTH_SECRET))
) {
  throw new Error(
    '[api auth] BETTER_AUTH_SECRET must be a unique value with at least 32 characters in production'
  )
}

export const auth = betterAuth({
  session: {
    expiresIn: IS_PRODUCTION ? 60 * 60 * 24 * 7 : 60 * 60 * 24,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60
    }
  },
  baseURL: API_BASE_URL,
  secret: BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications
    }
  }),
  trustedOrigins: [WEB_BASE_URL]
})
