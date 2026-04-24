import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'

interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

function getKey(ip: string, route: string): string {
  return `${ip}:${route}`
}

function getClientIp(c: { req: { header: (key: string) => string | undefined } }): string {
  return (
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    c.req.header('x-real-ip') ??
    'unknown'
  )
}

// 5 attempts per 15 minutes per IP for login endpoints
export const loginRateLimiter = createMiddleware(async (c, next) => {
  const ip = getClientIp(c)
  const key = getKey(ip, 'login')
  const now = Date.now()
  const windowMs = 15 * 60 * 1000 // 15 minutes
  const maxAttempts = 5

  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    await next()
    return
  }

  if (entry.count >= maxAttempts) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
    c.header('Retry-After', String(retryAfter))
    throw new HTTPException(429, {
      message: `Too many login attempts. Try again in ${Math.ceil(retryAfter / 60)} minutes.`,
    })
  }

  entry.count++
  await next()
})

export function resetLoginRateLimit(ip: string): void {
  store.delete(getKey(ip, 'login'))
}
