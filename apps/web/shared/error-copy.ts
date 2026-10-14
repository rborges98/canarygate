type ErrorCopy = {
  badge: string
  title: string
  description: string
}

const GENERIC: ErrorCopy = {
  badge: 'Something went wrong',
  title: 'The gate needs a moment.',
  description:
    'An unexpected error happened while loading this page. Try again, or head back home and come in through the front door.'
}

export function getErrorCopy(
  error: Error & { digest?: string }
): ErrorCopy {
  const haystack = `${error.message ?? ''} ${error.digest ?? ''}`.toLowerCase()

  const cases: Array<[RegExp, ErrorCopy]> = [
    [
      /unauthorized|401|session expir|invalid token/i,
      {
        badge: 'Session expired',
        title: 'Your session has expired.',
        description:
          'Sign in again to keep using the dashboard. Your data is safe — we will pick up right where you left off.'
      }
    ],
    [
      /networkerror|fetch failed|econnrefused|load failed|failed to fetch|timed out|timeout/i,
      {
        badge: 'Connection issue',
        title: "We couldn't reach the gate.",
        description:
          'Your connection dropped while we were loading this area. Check your network and try again.'
      }
    ],
    [
      /plan_limit|billing|subscription|quota/i,
      {
        badge: 'Plan limit',
        title: 'This action is beyond your current plan.',
        description:
          'Your plan does not cover this action right now. Upgrade or free up usage to keep going.'
      }
    ]
  ]

  for (const [re, copy] of cases) {
    if (re.test(haystack)) {
      return copy
    }
  }

  return GENERIC
}