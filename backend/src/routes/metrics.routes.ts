import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import { getAllMetrics, resetMetrics } from '../middleware/performance.middleware'

const router = Router()

// Get performance metrics (admin only)
router.get('/', authenticate, (req, res) => {
  // Check if user is admin
  const user = (req as any).user
  if (user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const metrics = getAllMetrics()
  res.json({
    metrics,
    timestamp: new Date().toISOString(),
  })
})

// Reset metrics (admin only)
router.post('/reset', authenticate, (req, res) => {
  // Check if user is admin
  const user = (req as any).user
  if (user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' })
  }

  resetMetrics()
  res.json({
    message: 'Metrics reset successfully',
    timestamp: new Date().toISOString(),
  })
})

export default router
