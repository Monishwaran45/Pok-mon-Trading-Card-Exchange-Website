import { Router } from 'express'
import {
  getUserProfile,
  updateUserProfile,
  getUserListings,
  getUserReviews,
  uploadProfilePicture,
  submitVerification,
  approveVerification,
} from '../controllers/user.controller'
import { createReview } from '../controllers/review.controller'
import { blockUser, unblockUser, getBlockedUsers } from '../controllers/block.controller'
import { authenticate, optionalAuth } from '../middleware/auth.middleware'
import { upload } from '../utils/upload'

const router = Router()

/**
 * @route   GET /api/users/:id
 * @desc    Get user profile by ID
 * @access  Public (with optional auth for own profile)
 */
router.get('/:id', optionalAuth, getUserProfile)

/**
 * @route   PUT /api/users/:id
 * @desc    Update user profile
 * @access  Private (own profile only)
 */
router.put('/:id', authenticate, updateUserProfile)

/**
 * @route   POST /api/users/:id/profile-picture
 * @desc    Upload profile picture
 * @access  Private (own profile only)
 */
router.post('/:id/profile-picture', authenticate, upload.single('image'), uploadProfilePicture)

/**
 * @route   POST /api/users/:id/verify
 * @desc    Submit verification documents
 * @access  Private (own account only)
 */
router.post('/:id/verify', authenticate, upload.array('documents', 5), submitVerification)

/**
 * @route   PUT /api/users/:id/verify/approve
 * @desc    Approve user verification (Admin only)
 * @access  Private (Admin)
 */
router.put('/:id/verify/approve', authenticate, approveVerification)

/**
 * @route   GET /api/users/:id/listings
 * @desc    Get user's card listings
 * @access  Public
 */
router.get('/:id/listings', getUserListings)

/**
 * @route   GET /api/users/:id/reviews
 * @desc    Get user's reviews
 * @access  Public
 */
router.get('/:id/reviews', getUserReviews)

/**
 * @route   POST /api/users/:id/reviews
 * @desc    Create a review for a user
 * @access  Private
 */
router.post('/:id/reviews', authenticate, createReview)

/**
 * @route   GET /api/users/blocked
 * @desc    Get list of blocked users
 * @access  Private
 */
router.get('/blocked', authenticate, getBlockedUsers)

/**
 * @route   POST /api/users/:id/block
 * @desc    Block a user
 * @access  Private
 */
router.post('/:id/block', authenticate, blockUser)

/**
 * @route   DELETE /api/users/:id/block
 * @desc    Unblock a user
 * @access  Private
 */
router.delete('/:id/block', authenticate, unblockUser)

export default router
