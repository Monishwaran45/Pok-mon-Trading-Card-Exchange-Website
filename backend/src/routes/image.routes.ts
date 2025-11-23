import { Router } from 'express'
import { serveOptimizedImage, getImageMetadata } from '../controllers/image.controller'
import { deviceDetectionMiddleware, imageCacheMiddleware } from '../middleware/image-optimization.middleware'

const router = Router()

// Apply device detection to all image routes
router.use(deviceDetectionMiddleware)

// Serve optimized image
router.get(
  '/optimized/:key(*)',
  imageCacheMiddleware,
  serveOptimizedImage
)

// Get image metadata
router.get(
  '/metadata/:key(*)',
  getImageMetadata
)

export default router
