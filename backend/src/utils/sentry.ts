import * as Sentry from '@sentry/node'
import { nodeProfilingIntegration } from '@sentry/profiling-node'
import { Express } from 'express'

export const initSentry = (app: Express) => {
  // Only initialize Sentry if DSN is provided
  if (!process.env.SENTRY_DSN) {
    console.warn('SENTRY_DSN not configured. Error tracking disabled.')
    return
  }

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    integrations: [
      // Enable HTTP calls tracing
      Sentry.httpIntegration(),
      // Enable Express.js middleware tracing
      Sentry.expressIntegration(),
      // Enable profiling
      nodeProfilingIntegration(),
    ],
    // Performance Monitoring
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    // Profiling
    profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    // Filter out sensitive data
    beforeSend(event) {
      // Remove sensitive headers
      if (event.request?.headers) {
        delete event.request.headers['authorization']
        delete event.request.headers['cookie']
      }

      // Remove sensitive data from request body
      if (event.request?.data) {
        const data = event.request.data as any
        if (data.password) data.password = '[REDACTED]'
        if (data.passwordHash) data.passwordHash = '[REDACTED]'
        if (data.token) data.token = '[REDACTED]'
      }

      return event
    },
  })

  // Setup Sentry request and error handlers
  Sentry.setupExpressErrorHandler(app)
}

// Error handler middleware - no-op if Sentry not configured
export const sentryErrorHandler = (_req: any, _res: any, next: any) => next()

// Capture exception manually
export const captureException = (error: Error, context?: Record<string, any>) => {
  if (process.env.SENTRY_DSN) {
    Sentry.captureException(error, {
      extra: context,
    })
  }
}

// Capture message manually
export const captureMessage = (message: string, level: Sentry.SeverityLevel = 'info') => {
  if (process.env.SENTRY_DSN) {
    Sentry.captureMessage(message, level)
  }
}
