import { Request, Response, NextFunction } from 'express'
import { getOptimizationProfile } from '../utils/image-optimization'

/**
 * Middleware to detect device type and attach optimization profile to request
 */
export function deviceDetectionMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const userAgent = req.headers['user-agent'] || ''
  const profile = getOptimizationProfile(userAgent)
  
  // Attach profile to request for use in image serving routes
  ;(req as any).deviceProfile = profile
  
  next()
}

/**
 * Middleware to set appropriate cache headers for optimized images
 */
export function imageCacheMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  // Set cache headers for images
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.setHeader('Vary', 'User-Agent')
  
  next()
}
