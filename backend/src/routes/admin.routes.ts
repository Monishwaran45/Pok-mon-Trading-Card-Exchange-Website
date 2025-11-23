import { Router } from 'express'
import {
  getReports,
  resolveReport,
  suspendUser,
  verifyUser,
} from '../controllers/admin.controller'
import { authenticate, requireAdmin } from '../middleware/auth.middleware'

const router = Router()

// All admin routes require authentication and admin privileges
router.use(authenticate, requireAdmin)

/**
 * @route   GET /api/admin/reports
 * @desc    Get all reports for admin review
 * @access  Private (Admin only)
 */
router.get('/reports', getReports)

/**
 * @route   PUT /api/admin/reports/:id
 * @desc    Resolve a report
 * @access  Private (Admin only)
 */
router.put('/reports/:id', resolveReport)

/**
 * @route   PUT /api/admin/users/:id/suspend
 * @desc    Suspend a user account
 * @access  Private (Admin only)
 */
router.put('/users/:id/suspend', suspendUser)

/**
 * @route   PUT /api/admin/users/:id/verify
 * @desc    Verify a user's identity
 * @access  Private (Admin only)
 */
router.put('/users/:id/verify', verifyUser)

export default router
