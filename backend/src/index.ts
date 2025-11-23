import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import { PrismaClient } from '@prisma/client'
import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import listingRoutes from './routes/listing.routes'
import tradeRoutes from './routes/trade.routes'
import wishlistRoutes from './routes/wishlist.routes'
import messageRoutes from './routes/message.routes'
import transactionRoutes from './routes/transaction.routes'
import adminRoutes from './routes/admin.routes'
import reportRoutes from './routes/report.routes'
import notificationRoutes from './routes/notification.routes'
import imageRoutes from './routes/image.routes'
import { startTradeExpirationJob } from './services/trade-expiration.service'
import { startFraudDetectionJob } from './services/fraud-detection.service'
import logger, { stream } from './utils/logger'
import { errorHandler, notFoundHandler } from './middleware/error.middleware'
import { initSentry } from './utils/sentry'
import { performanceMonitoring, startMetricsReporting } from './middleware/performance.middleware'
import metricsRoutes from './routes/metrics.routes'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Initialize Sentry - must be first
initSentry(app)

// Initialize Prisma Client
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

// Middleware
app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// HTTP request logging
app.use(
  morgan(
    ':method :url :status :res[content-length] - :response-time ms',
    { stream }
  )
)

// Performance monitoring
app.use(performanceMonitoring)

// Health check
app.get('/health', async (_req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
    })
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
    })
  }
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/listings', listingRoutes)
app.use('/api/trades', tradeRoutes)
app.use('/api/wishlist', wishlistRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/images', imageRoutes)
app.use('/api/metrics', metricsRoutes)

// Error handling - must be after all routes
app.use(notFoundHandler)
app.use(errorHandler)

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

// Only start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Server running on http://localhost:${PORT}`)
    logger.info(`📊 Database connected`)
  })

  // Start background jobs
  startTradeExpirationJob()
  startFraudDetectionJob()

  // Start metrics reporting
  startMetricsReporting()
}

export default app
