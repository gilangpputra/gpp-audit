import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { secureHeaders } from 'hono/secure-headers'
import { config } from 'dotenv'

import platformAuthRoutes from './routes/platform/auth'
import platformPesantrenRoutes from './routes/platform/pesantren'
import authRoutes from './routes/auth'
import ppsbRoutes from './routes/ppsb'
import ppsbMasterDataRoutes from './routes/ppsbMasterData'
import masterSantriRoutes from './routes/masterSantri'
import {
  financeStub, commerceStub, akademikStub, boardingStub,
  hrStub, asetStub, kdsStub, cmsStub,
} from './routes/_stubs/index'

config()

const app = new Hono()
const port = Number(process.env.PORT ?? 3001)
const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:5174,http://localhost:5175').split(',')

// ── Global Middleware ────────────────────────────────────────────────────────
app.use('*', logger())
app.use('*', secureHeaders())
app.use('*', cors({
  origin: corsOrigins,
  allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (c) => c.json({
  status: 'ok',
  service: 'pesantren-os-api',
  version: '1.0.0',
  timestamp: new Date().toISOString(),
}))

// ── Platform Admin Routes (Bobby & Gilang only) ──────────────────────────────
app.route('/platform/auth', platformAuthRoutes)
app.route('/platform/pesantren', platformPesantrenRoutes)

// ── Tenant Auth & Config ──────────────────────────────────────────────────────
app.route('/api/auth', authRoutes)
// Convenience alias — /api/config delegates to /api/auth/config
app.route('/api/config', authRoutes)

// ── Static Files ─────────────────────────────────────────────────────────────
app.use('/uploads/*', serveStatic({ root: './' }))

// ── Core Tenant Routes ────────────────────────────────────────────────────────
app.route('/api/ppsb', ppsbRoutes)
app.route('/api/ppsb', ppsbMasterDataRoutes)
app.route('/api/master-santri', masterSantriRoutes)

// ── Domain Stubs (return 501 until each domain is implemented) ───────────────
app.route('/api/finance', financeStub)
app.route('/api/commerce', commerceStub)
app.route('/api/akademik', akademikStub)
app.route('/api/boarding', boardingStub)
app.route('/api/hr', hrStub)
app.route('/api/aset', asetStub)
app.route('/api/kds', kdsStub)
app.route('/api/cms', cmsStub)

// ── Global Error Handler ─────────────────────────────────────────────────────
app.onError((err, c) => {
  const status = 'status' in err ? (err as { status: number }).status : 500
  if (status >= 500) {
    console.error(`[ERROR] ${err.message}`, err.stack)
  }
  return c.json({ error: true, message: err.message }, status as 400)
})

app.notFound((c) => c.json({ error: true, message: 'Route tidak ditemukan' }, 404))

// ── Start ────────────────────────────────────────────────────────────────────
serve({ fetch: app.fetch, port }, () => {
  console.log(`Pesantren OS API running on http://localhost:${port}`)
  console.log(`ENV: ${process.env.NODE_ENV ?? 'development'}`)
})

export default app
