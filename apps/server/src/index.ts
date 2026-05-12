import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { db } from './lib/db.js'

// ── Environment validation ──
const isProd = process.env.PROD === 'true'
const hasMongoUri = !!process.env.MONGODB_URI
console.log('[server] Environment:')
console.log('  PROD (deployment tier):', isProd ? '✓ true' : '✗ false (dev/preview)')
console.log('  MONGODB_URI:', hasMongoUri ? '✓ configured' : '✗ not set (in-memory DB)')
if (isProd && !hasMongoUri) {
  console.warn('[server] ⚠ PROD=true but MONGODB_URI is not set — using in-memory storage')
}

const app = express()
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001

app.use(cors({ origin: '*' }))
app.use(express.json())

// ── Request logging ──
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    console.log(`[api] ${req.method} ${req.path} → ${res.statusCode} (${Date.now() - start}ms)`)
  })
  next()
})

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', db: db.isProduction() ? 'mongodb' : 'in-memory' })
})

// --- Add your API routes below ---

// === auto-mounted routers (backend planner) ===
import bookingsRouter from './routes/bookings.js'
import conversationsRouter from './routes/conversations.js'
import dogsRouter from './routes/dogs.js'
import notificationsRouter from './routes/notifications.js'
import projectsRouter from './routes/projects.js'
import contactmessagesRouter from './routes/contactmessages.js'
import swipesRouter from './routes/swipes.js'
import walkerprofilesRouter from './routes/walkerprofiles.js'
import reviewsRouter from './routes/reviews.js'
import availabilityslotsRouter from './routes/availabilityslots.js'
app.use('/api/bookings', bookingsRouter)
app.use('/api/conversations', conversationsRouter)
app.use('/api/dogs', dogsRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/projects', projectsRouter)
app.use('/api/contactmessages', contactmessagesRouter)
app.use('/api/swipes', swipesRouter)
app.use('/api/walkerprofiles', walkerprofilesRouter)
app.use('/api/reviews', reviewsRouter)
app.use('/api/availabilityslots', availabilityslotsRouter)
// === end auto-mounted routers ===


// ── Error handler ──
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[server] Error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`[server] API server running on http://localhost:${PORT}`)
  console.log(`[server] DB mode: ${db.isProduction() ? 'MongoDB' : 'In-memory'}`)
})

export { app, db }