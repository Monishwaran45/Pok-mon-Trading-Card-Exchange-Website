import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger'

// Track API response times
export const performanceMonitoring = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now()

  // Store original end function
  const originalEnd = res.end

  // Override end function to capture response time
  res.end = function (chunk?: any, encoding?: any, callback?: any): Response {
    const duration = Date.now() - startTime
    const statusCode = res.statusCode

    // Log slow requests (> 1000ms)
    if (duration > 1000) {
      logger.warn('Slow API Request', {
        method: req.method,
        url: req.url,
        statusCode,
        duration: `${duration}ms`,
        userId: (req as any).user?.id,
      })
    }

    // Log all requests in debug mode
    logger.debug('API Request', {
      method: req.method,
      url: req.url,
      statusCode,
      duration: `${duration}ms`,
      userId: (req as any).user?.id,
    })

    // Track metrics by endpoint
    trackEndpointMetrics(req.method, req.route?.path || req.url, duration, statusCode)

    // Call original end function
    return originalEnd.call(this, chunk, encoding, callback)
  }

  next()
}

// In-memory metrics storage (in production, use Redis or a metrics service)
interface EndpointMetrics {
  count: number
  totalDuration: number
  avgDuration: number
  minDuration: number
  maxDuration: number
  errors: number
  lastReset: Date
}

const metricsStore = new Map<string, EndpointMetrics>()

const trackEndpointMetrics = (
  method: string,
  path: string,
  duration: number,
  statusCode: number
) => {
  const key = `${method}:${path}`
  const existing = metricsStore.get(key)

  if (existing) {
    existing.count++
    existing.totalDuration += duration
    existing.avgDuration = existing.totalDuration / existing.count
    existing.minDuration = Math.min(existing.minDuration, duration)
    existing.maxDuration = Math.max(existing.maxDuration, duration)
    if (statusCode >= 400) existing.errors++
  } else {
    metricsStore.set(key, {
      count: 1,
      totalDuration: duration,
      avgDuration: duration,
      minDuration: duration,
      maxDuration: duration,
      errors: statusCode >= 400 ? 1 : 0,
      lastReset: new Date(),
    })
  }
}

// Get metrics for a specific endpoint
export const getEndpointMetrics = (method: string, path: string): EndpointMetrics | undefined => {
  return metricsStore.get(`${method}:${path}`)
}

// Get all metrics
export const getAllMetrics = (): Record<string, EndpointMetrics> => {
  const metrics: Record<string, EndpointMetrics> = {}
  metricsStore.forEach((value, key) => {
    metrics[key] = value
  })
  return metrics
}

// Reset metrics
export const resetMetrics = () => {
  metricsStore.clear()
}

// Log metrics summary periodically
export const startMetricsReporting = () => {
  const interval = parseInt(process.env.METRICS_REPORT_INTERVAL || '300000') // Default 5 minutes

  setInterval(() => {
    const metrics = getAllMetrics()
    const summary = Object.entries(metrics).map(([endpoint, data]) => ({
      endpoint,
      requests: data.count,
      avgDuration: `${data.avgDuration.toFixed(2)}ms`,
      minDuration: `${data.minDuration}ms`,
      maxDuration: `${data.maxDuration}ms`,
      errorRate: `${((data.errors / data.count) * 100).toFixed(2)}%`,
    }))

    if (summary.length > 0) {
      logger.info('Performance Metrics Summary', { metrics: summary })
    }
  }, interval)
}
