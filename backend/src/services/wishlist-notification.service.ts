import { prisma } from '../lib/prisma'

/**
 * Check for wishlist matches when a new listing is created
 * Sends notifications to all users who have this card in their wishlist
 */
export async function notifyWishlistMatches(listingId: string) {
  try {
    // Get the listing with card details
    const listing = await prisma.cardListing.findUnique({
      where: { id: listingId },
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
      console.error(`Listing ${listingId} not found`)
      return { notified: 0 }
    }

    // Only notify for active listings
    if (listing.status !== 'ACTIVE') {
      return { notified: 0 }
    }

    // Find all users who have this card in their wishlist
    const wishlistItems = await prisma.wishlistItem.findMany({
      where: {
        cardId: listing.cardId,
        // Don't notify the listing owner
        userId: {
          not: listing.userId,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    if (wishlistItems.length === 0) {
      console.log(`No wishlist matches found for listing ${listingId}`)
      return { notified: 0 }
    }

    console.log(`Found ${wishlistItems.length} wishlist matches for listing ${listingId}`)

    // Create notifications for all matching users
    const notifications = wishlistItems.map((item) => ({
      userId: item.userId,
      type: 'WISHLIST_MATCH' as const,
      title: 'Wishlist Match Found!',
      message: `A ${listing.card.name} from ${listing.card.set} is now available`,
      link: `/listings/${listingId}`,
      isRead: false,
    }))

    await prisma.notification.createMany({
      data: notifications,
    })

    console.log(`Sent ${notifications.length} wishlist match notifications`)
    return { notified: notifications.length }
  } catch (error) {
    console.error('Error notifying wishlist matches:', error)
    throw error
  }
}
