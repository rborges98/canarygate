import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'
import { routing } from './i18n/routing'

const PUBLIC_PATHS = [
  '/',
  '/docs',
  '/home',
  '/login',
  '/verify',
  '/invite',
  '/api/auth',
  '/manifest.json',
  '/icon',
  '/opengraph-image'
]

const intlMiddleware = createMiddleware(routing)

const LOCALE_PREFIX = /^\/(pt|en)(?=\/|$)/

function stripLocale(pathname: string) {
  return pathname.replace(LOCALE_PREFIX, '') || '/'
}

function localeFromPath(pathname: string) {
  return pathname.match(LOCALE_PREFIX)?.[1]
}

function isPublicAssetPath(pathname: string) {
  return /\.[^/]+$/.test(pathname)
}

function isApiPath(pathname: string) {
  return pathname === '/api' || pathname.startsWith('/api/')
}

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((publicPath) => {
    if (publicPath === '/') {
      return pathname === publicPath
    }

    return pathname === publicPath || pathname.startsWith(`${publicPath}/`)
  })
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (!isPublicAssetPath(pathname)) {
    const pathnameWithoutLocale = stripLocale(pathname)

    if (!isPublicPath(pathnameWithoutLocale) && !getSessionCookie(request)) {
      const locale = localeFromPath(pathname)
      const loginPath = locale === 'en' ? '/en/login' : '/login'
      return NextResponse.redirect(new URL(loginPath, request.url))
    }
  }

  if (isApiPath(pathname) || isPublicAssetPath(pathname)) {
    return NextResponse.next()
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public/).*)']
}
