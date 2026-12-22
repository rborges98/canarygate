export type ErrorVariant = 'generic' | 'session' | 'connection' | 'planLimit'

const CASES: Array<[RegExp, ErrorVariant]> = [
  [/unauthorized|401|session expir|invalid token/i, 'session'],
  [
    /networkerror|fetch failed|econnrefused|load failed|failed to fetch|timed out|timeout/i,
    'connection'
  ],
  [/plan_limit|billing|subscription|quota/i, 'planLimit']
]

export function getErrorVariant(
  error: Error & { digest?: string }
): ErrorVariant {
  const haystack = `${error.message ?? ''} ${error.digest ?? ''}`.toLowerCase()

  for (const [re, variant] of CASES) {
    if (re.test(haystack)) {
      return variant
    }
  }

  return 'generic'
}
