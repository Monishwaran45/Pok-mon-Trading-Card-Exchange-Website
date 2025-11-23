import { prisma } from '../lib/prisma'

/**
 * Configuration for negative rating detection
 */
const NEGATIVE_RATING_THRESHOLD = 3 // Rating of 3 or below is considered negative
const NEGATIVE_RATING_COUNT_THRESHOLD = 3 // Number of negative ratings to trigger flag
const NEGATIVE_RATING_TIME_WINDOW_DAYS = 30 // Time window to check for negative ratings

/**
 * Check if a user has received multiple negative ratings and flag for admin review
 * @param userId - The user ID to check
 */
export async function checkNegativeRatings(userId: string): Promise<void> {
  try {
    // Calculate the date threshold (30 days ago)
    const dateThreshold = new Date()
    dateThreshold.setDate(dateThreshold.getDate() - NEGATIVE_RATING_TIME_WINDOW_DAYS)

    // Count negative ratings received in the time window
    const negativeRatingsCount = await prisma.review.count({
      where: {
        reviewedUserId: userId,
        rating: {
          lte: NEGATIVE_RATING_THRESHOLD,
        },
        createdAt: {
          gte: dateThreshold,
        },
      },
    })

    // If user has received multiple negative ratings, flag for admin review
    if (negativeRatingsCount >= NEGATIVE_RATING_COUNT_THRESHOLD) {
      // Check if user is already flagged
      const existingReport = await prisma.report.findFirst({
        where: {
          reportedUserId: userId,
          contentType: 'USER_NEGATIVE_RATINGS',
          status: 'PENDING',
        },
      })

      // Only create a new report if one doesn't already exist
      if (!existingReport) {
        // Create a system-generated report for admin review
        await prisma.report.create({
          data: {
            reporterId: userId, // System report, using the user's own ID
            reportedUserId: userId,
            contentType: 'USER_NEGATIVE_RATINGS',
            contentId: userId,
            reason: 'Multiple negative ratings',
            description: `User has received ${negativeRatingsCount} negative ratings (${NEGATIVE_RATING_THRESHOLD} stars or below) in the last ${NEGATIVE_RATING_TIME_WINDOW_DAYS} days.`,
            status: 'PENDING',
          },
        })

        console.log(
          `User ${userId} flagged for admin review due to ${negativeRatingsCount} negative ratings`
        )

        // Optionally, send notification to admins
        // In a real implementation, this would notify admin users
        // For now, we'll just log it
      }
    }
  } catch (error) {
    console.error('Error checking negative ratings:', error)
    // Don't throw - we don't want to fail the review creation if flagging fails
  }
}

/**
 * Background job to check all users for negative ratings
 * This would typically be run on a schedule (e.g., daily)
 */
export async function scanAllUsersForNegativeRatings(): Promise<void> {
  try {
    console.log('Starting negative ratings scan...')

    // Get all users who have received reviews
    const usersWithReviews = await prisma.user.findMany({
      where: {
        reviewsReceived: {
          some: {},
        },
      },
      select: {
        id: true,
      },
    })

    console.log(`Checking ${usersWithReviews.length} users for negative ratings...`)

    // Check each user
    for (const user of usersWithReviews) {
      await checkNegativeRatings(user.id)
    }

    console.log('Negative ratings scan completed')
  } catch (error) {
    console.error('Error in negative ratings scan:', error)
    throw error
  }
}

/**
 * Get flagged users for admin review
 * @returns List of users flagged for negative ratings
 */
export async function getFlaggedUsers() {
  try {
    const flaggedReports = await prisma.report.findMany({
      where: {
        contentType: 'USER_NEGATIVE_RATINGS',
        status: 'PENDING',
      },
      include: {
        reportedUser: {
          select: {
            id: true,
            username: true,
            email: true,
            rating: true,
            totalTrades: true,
            isVerified: true,
            _count: {
              select: {
                reviewsReceived: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return flaggedReports
  } catch (error) {
    console.error('Error getting flagged users:', error)
    throw error
  }
}
