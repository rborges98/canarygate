import type { ComponentProps } from 'react'
import { Link } from '@/i18n/navigation'

function isInternalDocsHref(href: string) {
  return (
    href === '/docs' || href.startsWith('/docs/') || href.startsWith('/docs#')
  )
}

export function MdxLink({ href, ...props }: ComponentProps<'a'>) {
  if (typeof href === 'string' && isInternalDocsHref(href)) {
    return <Link href={href} {...props} />
  }

  return <a href={href} {...props} />
}
