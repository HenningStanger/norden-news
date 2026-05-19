import createMiddleware from 'next-intl/middleware'
import { routing } from './routing'

const intlMiddleware = createMiddleware(routing)

export function proxy(request: Request) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return intlMiddleware(request as any)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
