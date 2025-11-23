import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { createReviewSchema } from '../utils/validation'
import { validateContent, sanitizeContent } from '../utils/content-moderation'
import { checkNegativeRatings } from '../services/rating-monitor.service'

/**
 * Create a review for a user after a transaction
 * POST /api/users/:id/reviews
 */
export async function createReview(req: Request, res: Response) {
  try {
    const { id: reviewedUserId } = req.params
    const reviewerId = req.user?.userId

    if (!reviewerId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'You must be logged in to create a review',
      })
    }

    // Validate request body
    const validatedData = createReviewSchema.parse(req.body)
    const { transactionId, rating, comment } = validatedData

    // Validate review content for inappropriate language
    const contentValidation = validateContent(comment)
    if (!contentValidation.isValid) {
      return res.status(400).json({
        error: 'Invalid content',
        message: contentValidation.reason,
      })
    }

    // Sanitize the comment
    const sanitizedComment = sanitizeContent(comment)

    // Check if reviewed user exists
    const reviewedUser = await prisma.user.findUnique({
      where: { id: reviewedUserId },
      select: { id: true },
    })

    if (!reviewedUser) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Cannot review yourself
    if (reviewerId === reviewedUserId) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'You cannot review yourself',
      })
    }

    // Check if transaction exists and involves both users
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      select: {
        id: true,
        buyerId: true,
        sellerId: true,
        status: true,
      },
    })

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
      })
    }

    // Verify the reviewer is part of the transaction
    if (transaction.buyerId !== reviewerId && transaction.sellerId !== reviewerId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only review users you have transacted with',
      })
    }

    // Verify the reviewed user is the other party in the transaction
    if (transaction.buyerId !== reviewedUserId && transaction.sellerId !== reviewedUserId) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'You can only review the other party in this transaction',
      })
    }

    // Check if transaction is completed
    if (transaction.status !== 'COMPLETED') {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'You can only review completed transactions',
      })
    }

    // Check if review already exists
    const existingReview = await prisma.review.findUnique({
      where: {
        reviewerId_transactionId: {
          reviewerId,
          transactionId,
        },
      },
    })

    if (existingReview) {
      return res.status(409).json({
        error: 'Review already exists',
        message: 'You have already reviewed this transaction',
      })
    }

    // Create the review
    const review = await prisma.review.create({
      data: {
        reviewerId,
        reviewedUserId,
        transactionId,
        rating,
        comment: sanitizedComment,
      },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
        reviewedUser: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    // Update the reviewed user's average rating
    await updateUserRating(reviewedUserId)

    // Create notification for reviewed user
    await prisma.notification.create({
      data: {
        userId: reviewedUserId,
        type: 'REVIEW_RECEIVED',
        title: 'New Review',
        message: `${review.reviewer.username} left you a ${rating}-star review`,
        link: `/profile/${reviewedUserId}`,
        isRead: false,
      },
    })

    // Check for negative ratings and flag if necessary
    // This runs asynchronously and won't block the response
    checkNegativeRatings(reviewedUserId).catch((error) => {
      console.error('Error checking negative ratings:', error)
    })

    return res.status(201).json({
      message: 'Review created successfully',
      review,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        details: error,
      })
    }

    console.error('Create review error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Helper function to update user's average rating
 */
async function updateUserRating(userId: string) {
  const avgRating = await prisma.review.aggregate({
    where: { reviewedUserId: userId },
    _avg: {
      rating: true,
    },
  })

  await prisma.user.update({
    where: { id: userId },
    data: {
      rating: avgRating._avg.rating || 0,
    },
  })
}
