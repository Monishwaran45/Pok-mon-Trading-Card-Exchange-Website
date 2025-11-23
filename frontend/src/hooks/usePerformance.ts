import { useEffect, useRef } from 'react'
import { measureRenderTime } from '../utils/performance'

/**
 * Hook to measure component render performance
 * @param componentName - Name of the component for logging
 */
export const usePerformance = (componentName: string) => {
  const renderStartTime = useRef<number>(performance.now())

  useEffect(() => {
    // Measure render time on mount
    measureRenderTime(componentName, renderStartTime.current)
  }, [componentName])

  // Return a function to manually measure performance
  const measureUpdate = () => {
    const startTime = performance.now()
    return () => {
      measureRenderTime(`${componentName} (update)`, startTime)
    }
  }

  return { measureUpdate }
}
