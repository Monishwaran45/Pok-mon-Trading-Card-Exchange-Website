import * as Sentry from '@sentry/react'

export const initSentry = () => {
  // Only initialize Sentry if DSN is provided
  const dsn = import.meta.env.VITE_SENTRY_DSN

  if (!dsn) {
    console.warn('VITE_SENTRY_DSN not configured. Error tracking disabled.')
    return
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE || 'development',
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    // Performance Monitoring
    tracesSampleRate: import.meta.env.MODE === 'production' ? 0.1 : 1.0,
    // Session Replay
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    // Filter out sensitive data
    beforeSend(event) {
      // Remove sensitive data from breadcrumbs
      if (event.breadcrumbs) {
        event.breadcrumbs = event.breadcrumbs.map((breadcrumb) => {
          if (breadcrumb.data) {
            const data = breadcrumb.data as any
            if (data.password) data.password = '[REDACTED]'
            if (data.token) data.token = '[REDACTED]'
          }
          return breadcrumb
        })
      }

      // Remove sensitive data from request
      if (event.request?.data) {
        const data = event.request.data as any
        if (data.password) data.password = '[REDACTED]'
        if (data.token) data.token = '[REDACTED]'
      }

      return event
    },
  })
}

// Capture exception manually
export const captureException = (error: Error, context?: Record<string, any>) => {
  if (import.meta.env.VITE_SENTRY_DSN) {
    Sentry.captureException(error, {
      extra: context,
    })
  }
}

// Capture message manually
export const captureMessage = (message: string, level: Sentry.SeverityLevel = 'info') => {
  if (import.meta.env.VITE_SENTRY_DSN) {
    Sentry.captureMessage(message, level)
  }
}
