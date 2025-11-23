import { Router } from 'express'
import {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  uploadListingImages,
  searchListings,
} from '../controllers/listing.controller'
import { authenticate } from '../middleware/auth.middleware'
import { upload } from '../utils/upload'

const router = Router()

/**
 * @route   GET /api/listings/search
 * @desc    Search listings by text
 * @access  Public
 */
router.get('/search', searchListings)

/**
 * @route   GET /api/listings
 * @desc    Get all listings with filters
 * @access  Public
 */
router.get('/', getListings)

/**
 * @route   GET /api/listings/:id
 * @desc    Get listing by ID
 * @access  Public
 */
router.get('/:id', getListingById)

/**
 * @route   POST /api/listings
 * @desc    Create new listing
 * @access  Private
 */
router.post('/', authenticate, createListing)

/**
 * @route   PUT /api/listings/:id
 * @desc    Update listing
 * @access  Private (own listing only)
 */
router.put('/:id', authenticate, updateListing)

/**
 * @route   DELETE /api/listings/:id
 * @desc    Delete listing
 * @access  Private (own listing only)
 */
router.delete('/:id', authenticate, deleteListing)

/**
 * @route   POST /api/listings/:id/images
 * @desc    Upload listing images
 * @access  Private (own listing only)
 */
router.post('/:id/images', authenticate, upload.array('images', 10), uploadListingImages)

export default router
