import { Router } from 'express'
import { createReport, getUserReports } from '../controllers/report.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

/**
 * @route   POST /api/reports
 * @desc    Create a content report
 * @access  Private
 */
router.post('/', authenticate, createReport)

/**
 * @route   GET /api/reports
 * @desc    Get user's reports
 * @access  Private
 */
router.get('/', authenticate, getUserReports)

export default router
