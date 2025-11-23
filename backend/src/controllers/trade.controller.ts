import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'
import { Prisma } from '@prisma/client'

// Validation schemas
const createTradeOfferSchema = z.object({
  listingId: z.string().uuid('Invalid listing ID'),
  offeredCards: z.array(z.string().uuid()).default([]),
  offeredAmount: z.number().positive('Offered amount must be positive').optional(),
  message: z.string().min(1, 'Message is required').max(500),
})

/**
 * Create a new trade offer
 * POST /api/trades/offers
 */
export async function createTradeOffer(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Validate request body
    const validatedData = createTradeOfferSchema.parse(req.body)

    // Verify listing exists and is active
    const listing = await prisma.cardListing.findUnique({
      where: { id: validatedData.listingId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    if (!listing) {
      return res.status(404).json({
        error: 'Listing not found',
      })
    }

    if (listing.status !== 'ACTIVE') {
      return res.status(400).json({
        error: 'Invalid listing',
        message: 'This listing is no longer active',
      })
    }

    // Prevent users from making offers on their own listings
    if (listing.userId === req.user.userId) {
      return res.status(400).json({
        error: 'Invalid operation',
        message: 'You cannot make an offer on your own listing',
      })
    }

    // Validate that at least cards or amount is provided
    if (validatedData.offeredCards.length === 0 && !validatedData.offeredAmount) {
      return res.status(400).json({
        error: 'Invalid offer',
        message: 'You must offer either cards, cash, or both',
      })
    }

    // Set expiration date (7 days from now)
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    // Create trade offer
    const tradeOffer = await prisma.tradeOffer.create({
      data: {
        listingId: validatedData.listingId,
        offererId: req.user.userId,
        listingOwnerId: listing.userId,
        offeredCards: validatedData.offeredCards,
        offeredAmount: validatedData.offeredAmount,
        message: validatedData.message,
        status: 'PENDING',
        expiresAt,
      },
      include: {
        listing: {
          include: {
            card: true,
          },
        },
        offerer: {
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

    // Create notification for listing owner
    await prisma.notification.create({
      data: {
        userId: listing.userId,
        type: 'TRADE_OFFER',
        title: 'New Trade Offer',
        message: `${req.user.username} made an offer on your ${listing.title}`,
        link: `/trades/offers/${tradeOffer.id}`,
        isRead: false,
      },
    })

    return res.status(201).json({
      message: 'Trade offer created successfully',
      tradeOffer,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }

    console.error('Create trade offer error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get trade offer by ID
 * GET /api/trades/offers/:id
 */
export async function getTradeOfferById(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    const tradeOffer = await prisma.tradeOffer.findUnique({
      where: { id },
      include: {
        listing: {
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
        },
        offerer: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
        listingOwner: {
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

    if (!tradeOffer) {
      return res.status(404).json({
        error: 'Trade offer not found',
      })
    }

    // Only allow offerer or listing owner to view the offer
    if (
      tradeOffer.offererId !== req.user.userId &&
      tradeOffer.listingOwnerId !== req.user.userId
    ) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this trade offer',
      })
    }

    return res.status(200).json({
      tradeOffer,
    })
  } catch (error) {
    console.error('Get trade offer error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Accept a trade offer
 * PUT /api/trades/offers/:id/accept
 */
export async function acceptTradeOffer(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Get trade offer with all related data
    const tradeOffer = await prisma.tradeOffer.findUnique({
      where: { id },
      include: {
        listing: {
          include: {
            card: true,
          },
        },
        offerer: {
          select: {
            id: true,
            username: true,
            totalTrades: true,
          },
        },
        listingOwner: {
          select: {
            id: true,
            username: true,
            totalTrades: true,
          },
        },
      },
    })

    if (!tradeOffer) {
      return res.status(404).json({
        error: 'Trade offer not found',
      })
    }

    // Only listing owner can accept
    if (tradeOffer.listingOwnerId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Only the listing owner can accept this offer',
      })
    }

    // Check if offer is still pending
    if (tradeOffer.status !== 'PENDING') {
      return res.status(400).json({
        error: 'Invalid operation',
        message: `This offer has already been ${tradeOffer.status.toLowerCase()}`,
      })
    }

    // Check if offer has expired
    if (tradeOffer.expiresAt < new Date()) {
      return res.status(400).json({
        error: 'Offer expired',
        message: 'This offer has expired',
      })
    }

    // Check if listing is still active
    if (tradeOffer.listing.status !== 'ACTIVE') {
      return res.status(400).json({
        error: 'Invalid listing',
        message: 'This listing is no longer active',
      })
    }

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Update trade offer status
      const updatedOffer = await tx.tradeOffer.update({
        where: { id },
        data: {
          status: 'ACCEPTED',
        },
      })

      // Update listing status to TRADED
      await tx.cardListing.update({
        where: { id: tradeOffer.listingId },
        data: {
          status: 'TRADED',
        },
      })

      // Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          buyerId: tradeOffer.offererId,
          sellerId: tradeOffer.listingOwnerId,
          listingId: tradeOffer.listingId,
          amount: tradeOffer.offeredAmount || 0,
          status: 'COMPLETED',
          paymentMethod: tradeOffer.offeredAmount ? 'trade_with_cash' : 'trade_only',
          completedAt: new Date(),
        },
      })

      // Update both users' trade counts
      await tx.user.update({
        where: { id: tradeOffer.offererId },
        data: {
          totalTrades: tradeOffer.offerer.totalTrades + 1,
        },
      })

      await tx.user.update({
        where: { id: tradeOffer.listingOwnerId },
        data: {
          totalTrades: tradeOffer.listingOwner.totalTrades + 1,
        },
      })

      // Create notification for offerer
      await tx.notification.create({
        data: {
          userId: tradeOffer.offererId,
          type: 'TRADE_ACCEPTED',
          title: 'Trade Offer Accepted',
          message: `${tradeOffer.listingOwner.username} accepted your offer for ${tradeOffer.listing.title}`,
          link: `/transactions/${transaction.id}`,
          isRead: false,
        },
      })

      // Create notification for listing owner
      await tx.notification.create({
        data: {
          userId: tradeOffer.listingOwnerId,
          type: 'TRANSACTION_COMPLETE',
          title: 'Trade Completed',
          message: `Your trade with ${tradeOffer.offerer.username} for ${tradeOffer.listing.title} is complete`,
          link: `/transactions/${transaction.id}`,
          isRead: false,
        },
      })

      return { updatedOffer, transaction }
    })

    return res.status(200).json({
      message: 'Trade offer accepted successfully',
      tradeOffer: result.updatedOffer,
      transaction: result.transaction,
    })
  } catch (error) {
    console.error('Accept trade offer error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Decline a trade offer
 * PUT /api/trades/offers/:id/decline
 */
export async function declineTradeOffer(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Get trade offer
    const tradeOffer = await prisma.tradeOffer.findUnique({
      where: { id },
      include: {
        listing: {
          include: {
            card: true,
          },
        },
        offerer: {
          select: {
            id: true,
            username: true,
          },
        },
        listingOwner: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    if (!tradeOffer) {
      return res.status(404).json({
        error: 'Trade offer not found',
      })
    }

    // Only listing owner can decline
    if (tradeOffer.listingOwnerId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Only the listing owner can decline this offer',
      })
    }

    // Check if offer is still pending
    if (tradeOffer.status !== 'PENDING') {
      return res.status(400).json({
        error: 'Invalid operation',
        message: `This offer has already been ${tradeOffer.status.toLowerCase()}`,
      })
    }

    // Update trade offer status
    const updatedOffer = await prisma.tradeOffer.update({
      where: { id },
      data: {
        status: 'DECLINED',
      },
    })

    // Create notification for offerer
    await prisma.notification.create({
      data: {
        userId: tradeOffer.offererId,
        type: 'TRADE_DECLINED',
        title: 'Trade Offer Declined',
        message: `${tradeOffer.listingOwner.username} declined your offer for ${tradeOffer.listing.title}`,
        link: `/listings/${tradeOffer.listingId}`,
        isRead: false,
      },
    })

    return res.status(200).json({
      message: 'Trade offer declined',
      tradeOffer: updatedOffer,
    })
  } catch (error) {
    console.error('Decline trade offer error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
