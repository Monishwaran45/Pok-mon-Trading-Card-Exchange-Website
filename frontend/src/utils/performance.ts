import { captureMessage } from './sentry'

// Track page load performance
export const trackPageLoad = () => {
  if (typeof window === 'undefined' || !window.performance) {
    return
  }

  // Wait for page to fully load
  window.addEventListener('load', () => {
    setTimeout(() => {
      const perfData = window.performance.timing
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart
      const connectTime = perfData.responseEnd - perfData.requestStart
      const renderTime = perfData.domComplete - perfData.domLoading
      const dnsTime = perfData.domainLookupEnd - perfData.domainLookupStart

      const metrics = {
        pageLoadTime: `${pageLoadTime}ms`,
        connectTime: `${connectTime}ms`,
        renderTime: `${renderTime}ms`,
        dnsTime: `${dnsTime}ms`,
        url: window.location.pathname,
      }

      console.log('Page Load Performance:', metrics)

      // Log slow page loads
      if (pageLoadTime > 3000) {
        captureMessage('Slow Page Load', 'warning')
        console.warn('Slow page load detected:', metrics)
      }

      // Send to analytics if configured
      if (import.meta.env.VITE_ANALYTICS_ENABLED === 'true') {
        sendPerformanceMetrics(metrics)
      }
    }, 0)
  })
}

// Track component render time
export const measureRenderTime = (componentName: string, startTime: number) => {
  const endTime = performance.now()
  const duration = endTime - startTime

  if (duration > 100) {
    console.warn(`Slow render detected for ${componentName}: ${duration.toFixed(2)}ms`)
  }

  return duration
}

// Track API call performance
export const trackApiCall = (endpoint: string, duration: number, status: number) => {
  const metrics = {
    endpoint,
    duration: `${duration}ms`,
    status,
    timestamp: new Date().toISOString(),
  }

  console.log('API Call Performance:', metrics)

  // Log slow API calls
  if (duration > 2000) {
    captureMessage(`Slow API Call: ${endpoint}`, 'warning')
    console.warn('Slow API call detected:', metrics)
  }

  // Send to analytics if configured
  if (import.meta.env.VITE_ANALYTICS_ENABLED === 'true') {
    sendPerformanceMetrics(metrics)
  }
}

// Track Core Web Vitals
export const trackWebVitals = () => {
  if (typeof window === 'undefined') {
    return
  }

  // Largest Contentful Paint (LCP)
  const observer = new PerformanceObserver((list) => {
    const entries = list.getEntries()
    const lastEntry = entries[entries.length - 1]
    const lcp = lastEntry.startTime

    console.log('LCP:', `${lcp.toFixed(2)}ms`)

    if (lcp > 2500) {
      captureMessage('Poor LCP Performance', 'warning')
    }
  })

  try {
    observer.observe({ entryTypes: ['largest-contentful-paint'] })
  } catch (e) {
    // LCP not supported
  }

  // First Input Delay (FID)
  const fidObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries()
    entries.forEach((entry: any) => {
      const fid = entry.processingStart - entry.startTime
      console.log('FID:', `${fid.toFixed(2)}ms`)

      if (fid > 100) {
        captureMessage('Poor FID Performance', 'warning')
      }
    })
  })

  try {
    fidObserver.observe({ entryTypes: ['first-input'] })
  } catch (e) {
    // FID not supported
  }

  // Cumulative Layout Shift (CLS)
  let clsValue = 0
  const clsObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as any[]) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value
      }
    }
    console.log('CLS:', clsValue.toFixed(3))

    if (clsValue > 0.1) {
      captureMessage('Poor CLS Performance', 'warning')
    }
  })

  try {
    clsObserver.observe({ entryTypes: ['layout-shift'] })
  } catch (e) {
    // CLS not supported
  }
}

// Send metrics to analytics service
const sendPerformanceMetrics = (metrics: Record<string, any>) => {
  // In production, send to your analytics service
  // For now, just log to console
  console.log('Performance Metrics:', metrics)

  // Example: Send to custom analytics endpoint
  // fetch('/api/analytics/performance', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(metrics),
  // }).catch(console.error)
}

// Create a performance mark
export const mark = (name: string) => {
  if (typeof window !== 'undefined' && window.performance) {
    performance.mark(name)
  }
}

// Measure between two marks
export const measure = (name: string, startMark: string, endMark: string) => {
  if (typeof window !== 'undefined' && window.performance) {
    try {
      performance.measure(name, startMark, endMark)
      const measure = performance.getEntriesByName(name)[0]
      console.log(`${name}: ${measure.duration.toFixed(2)}ms`)
      return measure.duration
    } catch (e) {
      console.error('Performance measurement failed:', e)
    }
  }
  return 0
}
