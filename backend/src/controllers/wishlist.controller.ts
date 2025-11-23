import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'

// Validation schemas
const addToWishlistSchema = z.object({
  cardId: z.string().uuid('Invalid card ID'),
})

/**
 * Get user's wishlist
 * GET /api/wishlist
 */
export async function getWishlist(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    const wishlistItems = await prisma.wishlistItem.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        card: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // For each card, check if there are active listings available
    const wishlistWithAvailability = await Promise.all(
      wishlistItems.map(async (item: typeof wishlistItems[0]) => {
        const activeListingsCount = await prisma.cardListing.count({
          where: {
            cardId: item.cardId,
            status: 'ACTIVE',
          },
        })

        return {
          ...item,
          availableListings: activeListingsCount,
        }
      })
    )

    return res.status(200).json({
      wishlist: wishlistWithAvailability,
    })
  } catch (error) {
    console.error('Get wishlist error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Add card to wishlist
 * POST /api/wishlist
 */
export async function addToWishlist(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Validate request body
    const validatedData = addToWishlistSchema.parse(req.body)

    // Verify card exists
    const card = await prisma.card.findUnique({
      where: { id: validatedData.cardId },
    })

    if (!card) {
      return res.status(404).json({
        error: 'Card not found',
      })
    }

    // Check if card is already in wishlist
    const existingItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_cardId: {
          userId: req.user.userId,
          cardId: validatedData.cardId,
        },
      },
    })

    if (existingItem) {
      return res.status(400).json({
        error: 'Card already in wishlist',
        message: 'This card is already in your wishlist',
      })
    }

    // Add to wishlist
    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        userId: req.user.userId,
        cardId: validatedData.cardId,
      },
      include: {
        card: true,
      },
    })

    return res.status(201).json({
      message: 'Card added to wishlist',
      wishlistItem,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }

    console.error('Add to wishlist error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Remove card from wishlist
 * DELETE /api/wishlist/:cardId
 */
export async function removeFromWishlist(req: Request, res: Response) {
  try {
    const { cardId } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Check if card is in wishlist
    const wishlistItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_cardId: {
          userId: req.user.userId,
          cardId,
        },
      },
    })

    if (!wishlistItem) {
      return res.status(404).json({
        error: 'Wishlist item not found',
        message: 'This card is not in your wishlist',
      })
    }

    // Remove from wishlist
    await prisma.wishlistItem.delete({
      where: {
        userId_cardId: {
          userId: req.user.userId,
          cardId,
        },
      },
    })

    return res.status(200).json({
      message: 'Card removed from wishlist',
    })
  } catch (error) {
    console.error('Remove from wishlist error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
