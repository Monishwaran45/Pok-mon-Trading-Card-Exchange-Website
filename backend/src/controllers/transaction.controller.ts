import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'

// Validation schemas
const createTransactionSchema = z.object({
  listingId: z.string().uuid('Invalid listing ID'),
  amount: z.number().positive('Amount must be positive'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
})

/**
 * Create a new transaction (for direct purchases)
 * POST /api/transactions
 */
export async function createTransaction(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Validate request body
    const validatedData = createTransactionSchema.parse(req.body)

    // Get listing with seller info
    const listing = await prisma.cardListing.findUnique({
      where: { id: validatedData.listingId },
      include: {
        card: true,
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

    // Check if listing is active
    if (listing.status !== 'ACTIVE') {
      return res.status(400).json({
        error: 'Invalid listing',
        message: 'This listing is no longer active',
      })
    }

    // Prevent buying own listing
    if (listing.userId === req.user.userId) {
      return res.status(400).json({
        error: 'Invalid operation',
        message: 'You cannot purchase your own listing',
      })
    }

    // Check if listing has a price (not trade-only)
    if (listing.isTradeOnly) {
      return res.status(400).json({
        error: 'Invalid operation',
        message: 'This listing is trade-only',
      })
    }

    // Verify amount matches listing price
    if (listing.price && Math.abs(validatedData.amount - listing.price) > 0.01) {
      return res.status(400).json({
        error: 'Invalid amount',
        message: 'Amount does not match listing price',
      })
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        buyerId: req.user.userId,
        sellerId: listing.userId,
        listingId: validatedData.listingId,
        amount: validatedData.amount,
        status: 'PENDING',
        paymentMethod: validatedData.paymentMethod,
      },
      include: {
        buyer: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
          },
        },
        listing: {
          include: {
            card: true,
          },
        },
      },
    })

    // Create notification for seller
    await prisma.notification.create({
      data: {
        userId: listing.userId,
        type: 'TRANSACTION_COMPLETE',
        title: 'New Purchase',
        message: `${req.user.username} purchased your ${listing.title}`,
        link: `/transactions/${transaction.id}`,
        isRead: false,
      },
    })

    return res.status(201).json({
      message: 'Transaction created successfully',
      transaction,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }

    console.error('Create transaction error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get transaction by ID
 * GET /api/transactions/:id
 */
export async function getTransactionById(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
            rating: true,
          },
        },
        listing: {
          include: {
            card: true,
          },
        },
        reviews: true,
      },
    })

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
      })
    }

    // Only allow buyer or seller to view transaction
    if (
      transaction.buyerId !== req.user.userId &&
      transaction.sellerId !== req.user.userId
    ) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this transaction',
      })
    }

    return res.status(200).json({
      transaction,
    })
  } catch (error) {
    console.error('Get transaction error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get user's trade history
 * GET /api/trades/history
 */
export async function getTradeHistory(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    const { limit = '20', offset = '0', status } = req.query

    // Build where clause
    const where: any = {
      OR: [{ buyerId: req.user.userId }, { sellerId: req.user.userId }],
    }

    if (status) {
      where.status = status
    }

    // Get transactions
    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        buyer: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
        listing: {
          include: {
            card: true,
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
    const total = await prisma.transaction.count({ where })

    return res.status(200).json({
      transactions,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    })
  } catch (error) {
    console.error('Get trade history error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Process payment for a transaction
 * POST /api/transactions/:id/payment
 */
export async function processTransactionPayment(req: Request, res: Response) {
  try {
    const { id } = req.params
    const { paymentMethodId } = req.body

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    if (!paymentMethodId) {
      return res.status(400).json({
        error: 'Payment method required',
      })
    }

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id },
    })

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
      })
    }

    // Only buyer can process payment
    if (transaction.buyerId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Only the buyer can process payment',
      })
    }

    // Process payment
    const { processPayment } = await import('../services/payment.service')
    const result = await processPayment(id, paymentMethodId)

    if (!result.success) {
      return res.status(400).json({
        error: 'Payment failed',
        message: result.error || 'Payment processing failed',
      })
    }

    return res.status(200).json({
      message: 'Payment processed successfully',
    })
  } catch (error) {
    console.error('Process payment error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Handle Stripe webhook
 * POST /api/transactions/webhook
 */
export async function handleStripeWebhook(req: Request, res: Response) {
  try {
    const event = req.body

    const { handlePaymentWebhook } = await import('../services/payment.service')
    await handlePaymentWebhook(event)

    return res.status(200).json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return res.status(400).json({
      error: 'Webhook handling failed',
    })
  }
}

/**
 * Initiate a dispute for a transaction
 * POST /api/transactions/:id/dispute
 */
export async function initiateDispute(req: Request, res: Response) {
  try {
    const { id } = req.params
    const { reason } = req.body

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
      return res.status(400).json({
        error: 'Dispute reason required',
      })
    }

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            username: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
          },
        },
        listing: {
          include: {
            card: true,
          },
        },
      },
    })

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
      })
    }

    // Only buyer or seller can initiate dispute
    if (
      transaction.buyerId !== req.user.userId &&
      transaction.sellerId !== req.user.userId
    ) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Only transaction participants can initiate a dispute',
      })
    }

    // Can only dispute completed transactions
    if (transaction.status !== 'COMPLETED') {
      return res.status(400).json({
        error: 'Invalid operation',
        message: 'Can only dispute completed transactions',
      })
    }

    // Update transaction status to disputed
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        status: 'DISPUTED',
      },
    })

    // Create notifications for both parties and admins
    const otherUserId =
      transaction.buyerId === req.user.userId
        ? transaction.sellerId
        : transaction.buyerId

    await prisma.notification.create({
      data: {
        userId: otherUserId,
        type: 'SYSTEM',
        title: 'Transaction Disputed',
        message: `A dispute has been initiated for ${transaction.listing.title}`,
        link: `/transactions/${id}`,
        isRead: false,
      },
    })

    // In a real implementation, notify admins via email or admin dashboard
    console.log(`Dispute initiated for transaction ${id} by user ${req.user.userId}`)
    console.log(`Reason: ${reason}`)

    return res.status(200).json({
      message: 'Dispute initiated successfully',
      transaction: updatedTransaction,
    })
  } catch (error) {
    console.error('Initiate dispute error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
