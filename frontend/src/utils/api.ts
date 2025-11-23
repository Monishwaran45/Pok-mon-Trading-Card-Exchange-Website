import { trackApiCall } from './performance'
import { captureException } from './sentry'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

/**
 * Enhanced fetch wrapper with performance tracking and error handling
 */
export const apiClient = async <T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> => {
  const startTime = performance.now()
  const { params, ...fetchOptions } = options

  // Build URL with query parameters
  let url = `${API_BASE_URL}${endpoint}`
  if (params) {
    const queryString = new URLSearchParams(params).toString()
    url += `?${queryString}`
  }

  // Set default headers
  const headers = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: 'include', // Include cookies for authentication
    })

    const duration = performance.now() - startTime

    // Track API call performance
    trackApiCall(endpoint, duration, response.status)

    // Handle non-OK responses
    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: response.statusText,
      }))

      throw new Error(error.message || `HTTP ${response.status}`)
    }

    // Parse JSON response
    const data = await response.json()
    return data
  } catch (error) {
    const duration = performance.now() - startTime

    // Track failed API call
    trackApiCall(endpoint, duration, 0)

    // Capture exception in Sentry
    captureException(error as Error, {
      endpoint,
      method: fetchOptions.method || 'GET',
    })

    throw error
  }
}

// Convenience methods
export const api = {
  get: <T = any>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, data?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    }),

  put: <T = any>(endpoint: string, data?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: <T = any>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'DELETE' }),

  patch: <T = any>(endpoint: string, data?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
}
