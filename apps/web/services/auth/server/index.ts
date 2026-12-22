import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { emailOTP } from 'better-auth/plugins'
import { nextCookies } from 'better-auth/next-js'
import { getDb } from '@canarygate/database/client'
import {
  users,
  sessions,
  accounts,
  verifications
} from '@canarygate/database/schema'
import { Resend } from 'resend'
import { createLogger } from '@canarygate/logger'

import 'server-only'

const IS_PRODUCTION = process.env.NODE_ENV === 'production'
const IS_BUILD_TIME = !process.env.NEXT_RUNTIME

function getRequiredEnv(name: string) {
  const value = process.env[name]

  if (!value) {
    if (IS_BUILD_TIME) {
      return ''
    }

    throw new Error(`[web auth] Missing required env var: ${name}`)
  }

  return value
}

function getRequiredUrl(name: string, developmentFallback: string) {
  const value = process.env[name]

  if (value) {
    return value
  }

  if (!IS_PRODUCTION) {
    return developmentFallback
  }

  if (IS_BUILD_TIME) {
    return ''
  }

  throw new Error(`[web auth] Missing required env var: ${name}`)
}

const APP_BASE_URL = getRequiredUrl(
  'NEXT_PUBLIC_APP_URL',
  'http://localhost:3000'
)
const BETTER_AUTH_SECRET = getRequiredEnv('BETTER_AUTH_SECRET')

if (
  IS_PRODUCTION &&
  !IS_BUILD_TIME &&
  (BETTER_AUTH_SECRET.length < 32 ||
    BETTER_AUTH_SECRET === 'local-dev-secret-change-me-32chars-min!')
) {
  throw new Error(
    '[web auth] BETTER_AUTH_SECRET must be a unique value with at least 32 characters in production'
  )
}

const RESEND_API_KEY = getRequiredEnv('RESEND_API_KEY')
const EARLY_ACCESS_ACTIVE = process.env.EARLY_ACCESS_ACTIVE === 'true'

const resend = new Resend(RESEND_API_KEY)
const RESEND_SENDER =
  process.env.RESEND_SENDER ?? 'CanaryGate <onboarding@resend.dev>'

if (IS_PRODUCTION && !IS_BUILD_TIME && !process.env.RESEND_SENDER) {
  throw new Error('[web auth] RESEND_SENDER must be set in production')
}

const log = createLogger({ service: 'canarygate-web-auth' })

export const auth = betterAuth({
  baseURL: APP_BASE_URL,
  secret: BETTER_AUTH_SECRET,
  session: {
    expiresIn: IS_PRODUCTION ? 60 * 60 * 24 * 7 : 60 * 60 * 24,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60
    }
  },
  database: drizzleAdapter(getDb(), {
    provider: 'pg',
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications
    }
  }),
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      async sendVerificationOTP({ email, otp }) {
        try {
          const { error } = await resend.emails.send({
            from: RESEND_SENDER,
            to: email,
            subject: 'Your CanaryGate sign-in code',
            text: `Your verification code is: ${otp}\n\nThis code expires in 5 minutes.`
          })
          if (error) {
            throw new Error(error.message)
          }
        } catch (error) {
          log.error(
            { err: error, scope: 'auth.emailOtp.send' },
            'Failed to send OTP email'
          )
          throw error
        }
      }
    }),
    nextCookies()
  ],
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              earlyAccess: EARLY_ACCESS_ACTIVE
            }
          }
        }
      }
    }
  }
})

export type Auth = typeof auth
