import { Router } from 'express'
import { getWishlist, addToWishlist, removeFromWishlist } from '../controllers/wishlist.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

/**
 * @route   GET /api/wishlist
 * @desc    Get user's wishlist
 * @access  Private
 */
router.get('/', authenticate, getWishlist)

/**
 * @route   POST /api/wishlist
 * @desc    Add card to wishlist
 * @access  Private
 */
router.post('/', authenticate, addToWishlist)

/**
 * @route   DELETE /api/wishlist/:cardId
 * @desc    Remove card from wishlist
 * @access  Private
 */
router.delete('/:cardId', authenticate, removeFromWishlist)

export default router
