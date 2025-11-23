import { prisma } from '../lib/prisma'
import { Prisma } from '@prisma/client'

/**
 * Check and expire pending trade offers that have passed their expiration date
 */
export async function expireTradeOffers() {
  try {
    const now = new Date()

    // Find all pending offers that have expired
    const expiredOffers = await prisma.tradeOffer.findMany({
      where: {
        status: 'PENDING',
        expiresAt: {
          lt: now,
        },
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

    if (expiredOffers.length === 0) {
      console.log('No expired trade offers found')
      return { expired: 0 }
    }

    console.log(`Found ${expiredOffers.length} expired trade offers`)

    // Process each expired offer
    for (const offer of expiredOffers) {
      await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        // Update offer status to EXPIRED
        await tx.tradeOffer.update({
          where: { id: offer.id },
          data: {
            status: 'EXPIRED',
          },
        })

        // Create notification for offerer
        await tx.notification.create({
          data: {
            userId: offer.offererId,
            type: 'SYSTEM',
            title: 'Trade Offer Expired',
            message: `Your offer for ${offer.listing.title} has expired`,
            link: `/listings/${offer.listingId}`,
            isRead: false,
          },
        })

        // Create notification for listing owner
        await tx.notification.create({
          data: {
            userId: offer.listingOwnerId,
            type: 'SYSTEM',
            title: 'Trade Offer Expired',
            message: `An offer from ${offer.offerer.username} for ${offer.listing.title} has expired`,
            link: `/listings/${offer.listingId}`,
            isRead: false,
          },
        })
      })
    }

    console.log(`Successfully expired ${expiredOffers.length} trade offers`)
    return { expired: expiredOffers.length }
  } catch (error) {
    console.error('Error expiring trade offers:', error)
    throw error
  }
}

/**
 * Start the trade offer expiration job
 * Runs every hour to check for expired offers
 */
export function startTradeExpirationJob() {
  // Run immediately on startup
  expireTradeOffers().catch((error) => {
    console.error('Initial trade expiration check failed:', error)
  })

  // Run every hour (3600000 ms)
  const intervalId = setInterval(() => {
    expireTradeOffers().catch((error) => {
      console.error('Scheduled trade expiration check failed:', error)
    })
  }, 3600000)

  console.log('Trade offer expiration job started (runs every hour)')

  return intervalId
}
