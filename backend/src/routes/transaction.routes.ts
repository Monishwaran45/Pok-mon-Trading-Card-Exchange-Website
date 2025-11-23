import { Router } from 'express'
import {
  createTransaction,
  getTransactionById,
  processTransactionPayment,
  handleStripeWebhook,
  initiateDispute,
} from '../controllers/transaction.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

/**
 * @route   POST /api/transactions
 * @desc    Create a new transaction
 * @access  Private
 */
router.post('/', authenticate, createTransaction)

/**
 * @route   GET /api/transactions/:id
 * @desc    Get transaction by ID
 * @access  Private (buyer or seller only)
 */
router.get('/:id', authenticate, getTransactionById)

/**
 * @route   POST /api/transactions/:id/payment
 * @desc    Process payment for a transaction
 * @access  Private (buyer only)
 */
router.post('/:id/payment', authenticate, processTransactionPayment)

/**
 * @route   POST /api/transactions/webhook
 * @desc    Handle Stripe webhook events
 * @access  Public (Stripe only)
 */
router.post('/webhook', handleStripeWebhook)

/**
 * @route   POST /api/transactions/:id/dispute
 * @desc    Initiate a dispute for a transaction
 * @access  Private (buyer or seller only)
 */
router.post('/:id/dispute', authenticate, initiateDispute)

export default router
