import { Router } from 'express'
import {
  createTradeOffer,
  getTradeOfferById,
  acceptTradeOffer,
  declineTradeOffer,
} from '../controllers/trade.controller'
import { getTradeHistory } from '../controllers/transaction.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

/**
 * @route   POST /api/trades/offers
 * @desc    Create a new trade offer
 * @access  Private
 */
router.post('/offers', authenticate, createTradeOffer)

/**
 * @route   GET /api/trades/offers/:id
 * @desc    Get trade offer by ID
 * @access  Private (offerer or listing owner only)
 */
router.get('/offers/:id', authenticate, getTradeOfferById)

/**
 * @route   PUT /api/trades/offers/:id/accept
 * @desc    Accept a trade offer
 * @access  Private (listing owner only)
 */
router.put('/offers/:id/accept', authenticate, acceptTradeOffer)

/**
 * @route   PUT /api/trades/offers/:id/decline
 * @desc    Decline a trade offer
 * @access  Private (listing owner only)
 */
router.put('/offers/:id/decline', authenticate, declineTradeOffer)

/**
 * @route   GET /api/trades/history
 * @desc    Get user's trade history
 * @access  Private
 */
router.get('/history', authenticate, getTradeHistory)

export default router
