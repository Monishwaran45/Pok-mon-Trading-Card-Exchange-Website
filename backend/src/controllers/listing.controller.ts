import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'

// Validation schemas
const createListingSchema = z.object({
  cardId: z.string().uuid('Invalid card ID'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  condition: z.enum(['MINT', 'NEAR_MINT', 'EXCELLENT', 'GOOD', 'PLAYED', 'POOR']),
  price: z.number().positive('Price must be positive').optional(),
  isTradeOnly: z.boolean().default(false),
  images: z.array(z.string().url()).min(1, 'At least one image is required').max(10),
})

const updateListingSchema = createListingSchema.partial()

/**
 * Get all listings with pagination and filters
 * GET /api/listings
 */
export async function getListings(req: Request, res: Response) {
  try {
    const {
      status = 'ACTIVE',
      limit = '20',
      offset = '0',
      cardId,
      userId,
      condition,
      minPrice,
      maxPrice,
      isTradeOnly,
    } = req.query

    // Build where clause
    const where: any = {}

    if (status) {
      where.status = status
    }

    if (cardId) {
      where.cardId = cardId
    }

    if (userId) {
      where.userId = userId
    }

    if (condition) {
      where.condition = condition
    }

    if (isTradeOnly !== undefined) {
      where.isTradeOnly = isTradeOnly === 'true'
    }

    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) {
        where.price.gte = parseFloat(minPrice as string)
      }
      if (maxPrice) {
        where.price.lte = parseFloat(maxPrice as string)
      }
    }

    // Get listings
    const listings = await prisma.cardListing.findMany({
      where,
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    })

    // Get total count
    const total = await prisma.cardListing.count({ where })

    return res.status(200).json({
      listings,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    })
  } catch (error) {
    console.error('Get listings error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get listing by ID
 * GET /api/listings/:id
 */
export async function getListingById(req: Request, res: Response) {
  try {
    const { id } = req.params

    const listing = await prisma.cardListing.findUnique({
      where: { id },
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
            totalTrades: true,
          },
        },
      },
    })

    if (!listing) {
      return res.status(404).json({
        error: 'Listing not found',
      })
    }

    return res.status(200).json({
      listing,
    })
  } catch (error) {
    console.error('Get listing by ID error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Create new listing
 * POST /api/listings
 */
export async function createListing(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Validate request body
    const validatedData = createListingSchema.parse(req.body)

    // Verify card exists
    const card = await prisma.card.findUnique({
      where: { id: validatedData.cardId },
    })

    if (!card) {
      return res.status(404).json({
        error: 'Card not found',
      })
    }

    // Create listing
    const listing = await prisma.cardListing.create({
      data: {
        userId: req.user.userId,
        cardId: validatedData.cardId,
        title: validatedData.title,
        description: validatedData.description,
        condition: validatedData.condition,
        price: validatedData.price,
        isTradeOnly: validatedData.isTradeOnly,
        images: validatedData.images,
        status: 'ACTIVE',
      },
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
      },
    })

    // Notify users who have this card in their wishlist (async, don't wait)
    const { notifyWishlistMatches } = await import('../services/wishlist-notification.service')
    notifyWishlistMatches(listing.id).catch((error) => {
      console.error('Failed to send wishlist notifications:', error)
    })

    return res.status(201).json({
      message: 'Listing created successfully',
      listing,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }

    console.error('Create listing error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Update listing
 * PUT /api/listings/:id
 */
export async function updateListing(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Check if listing exists and belongs to user
    const existingListing = await prisma.cardListing.findUnique({
      where: { id },
    })

    if (!existingListing) {
      return res.status(404).json({
        error: 'Listing not found',
      })
    }

    if (existingListing.userId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only update your own listings',
      })
    }

    // Validate request body
    const validatedData = updateListingSchema.parse(req.body)

    // If cardId is being changed, verify new card exists
    if (validatedData.cardId) {
      const card = await prisma.card.findUnique({
        where: { id: validatedData.cardId },
      })

      if (!card) {
        return res.status(404).json({
          error: 'Card not found',
        })
      }
    }

    // Update listing
    const updatedListing = await prisma.cardListing.update({
      where: { id },
      data: validatedData,
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
      },
    })

    return res.status(200).json({
      message: 'Listing updated successfully',
      listing: updatedListing,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }

    console.error('Update listing error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Delete listing
 * DELETE /api/listings/:id
 */
export async function deleteListing(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Check if listing exists and belongs to user
    const existingListing = await prisma.cardListing.findUnique({
      where: { id },
    })

    if (!existingListing) {
      return res.status(404).json({
        error: 'Listing not found',
      })
    }

    if (existingListing.userId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only delete your own listings',
      })
    }

    // Delete listing
    await prisma.cardListing.delete({
      where: { id },
    })

    return res.status(200).json({
      message: 'Listing deleted successfully',
    })
  } catch (error) {
    console.error('Delete listing error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}


/**
 * Upload listing images
 * POST /api/listings/:id/images
 */
export async function uploadListingImages(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Check if listing exists and belongs to user
    const existingListing = await prisma.cardListing.findUnique({
      where: { id },
    })

    if (!existingListing) {
      return res.status(404).json({
        error: 'Listing not found',
      })
    }

    if (existingListing.userId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only upload images to your own listings',
      })
    }

    // Check if files were uploaded
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        error: 'No files uploaded',
        message: 'Please provide at least one image',
      })
    }

    // Check max images limit (10 total)
    const currentImageCount = existingListing.images.length
    const newImageCount = req.files.length

    if (currentImageCount + newImageCount > 10) {
      return res.status(400).json({
        error: 'Too many images',
        message: `Maximum 10 images allowed. Current: ${currentImageCount}, Attempting to add: ${newImageCount}`,
      })
    }

    // Upload images to S3 (or mock S3)
    const { uploadToS3 } = await import('../utils/upload')
    const imageUrls: string[] = []

    for (const file of req.files) {
      const url = await uploadToS3(file, req.user.userId)
      imageUrls.push(url)
    }

    // Update listing with new images
    const updatedListing = await prisma.cardListing.update({
      where: { id },
      data: {
        images: [...existingListing.images, ...imageUrls],
      },
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
      },
    })

    return res.status(200).json({
      message: 'Images uploaded successfully',
      listing: updatedListing,
      uploadedImages: imageUrls,
    })
  } catch (error) {
    if (error instanceof Error) {
      // Handle validation errors from upload utility
      if (error.message.includes('Invalid') || error.message.includes('exceeds')) {
        return res.status(400).json({
          error: 'Invalid file',
          message: error.message,
        })
      }
    }

    console.error('Upload listing images error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}


/**
 * Search listings by text
 * GET /api/listings/search
 */
export async function searchListings(req: Request, res: Response) {
  try {
    const {
      q, // search query
      limit = '20',
      offset = '0',
      condition,
      minPrice,
      maxPrice,
      type,
      rarity,
      set,
      sortBy = 'relevance', // relevance, price, date
      sortOrder = 'desc',
    } = req.query

    if (!q || typeof q !== 'string') {
      return res.status(400).json({
        error: 'Search query required',
        message: 'Please provide a search query (q parameter)',
      })
    }

    // Build where clause for listings
    const listingWhere: any = {
      status: 'ACTIVE',
    }

    // Add condition filter
    if (condition) {
      listingWhere.condition = condition
    }

    // Add price range filter
    if (minPrice || maxPrice) {
      listingWhere.price = {}
      if (minPrice) {
        listingWhere.price.gte = parseFloat(minPrice as string)
      }
      if (maxPrice) {
        listingWhere.price.lte = parseFloat(maxPrice as string)
      }
    }

    // Build where clause for cards (for text search)
    const cardWhere: any = {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { set: { contains: q, mode: 'insensitive' } },
        { rarity: { contains: q, mode: 'insensitive' } },
      ],
    }

    // Add card filters
    if (type) {
      cardWhere.type = { has: type }
    }

    if (rarity) {
      cardWhere.rarity = rarity
    }

    if (set) {
      cardWhere.set = { contains: set as string, mode: 'insensitive' }
    }

    // Combine listing and card filters
    listingWhere.card = cardWhere

    // Build orderBy clause
    let orderBy: any = {}
    if (sortBy === 'price') {
      orderBy = { price: sortOrder }
    } else if (sortBy === 'date') {
      orderBy = { createdAt: sortOrder }
    } else {
      // Default to date for relevance (could be enhanced with full-text search)
      orderBy = { createdAt: 'desc' }
    }

    // Search listings
    const listings = await prisma.cardListing.findMany({
      where: listingWhere,
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
      },
      orderBy,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    })

    // Build where clause for title/description search
    const titleDescWhere: any = {
      status: 'ACTIVE',
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ],
    }

    if (condition) {
      titleDescWhere.condition = condition
    }

    if (minPrice || maxPrice) {
      titleDescWhere.price = {}
      if (minPrice) {
        titleDescWhere.price.gte = parseFloat(minPrice as string)
      }
      if (maxPrice) {
        titleDescWhere.price.lte = parseFloat(maxPrice as string)
      }
    }

    // Also search in listing titles and descriptions
    const titleDescriptionListings = await prisma.cardListing.findMany({
      where: titleDescWhere,
      include: {
        card: true,
        user: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
      },
      orderBy,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    })

    // Combine and deduplicate results
    const allListings = [...listings, ...titleDescriptionListings]
    const uniqueListings = Array.from(
      new Map(allListings.map(item => [item.id, item])).values()
    )

    // Get total count
    const total = uniqueListings.length

    return res.status(200).json({
      listings: uniqueListings.slice(0, parseInt(limit as string)),
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
      query: q,
    })
  } catch (error) {
    console.error('Search listings error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
