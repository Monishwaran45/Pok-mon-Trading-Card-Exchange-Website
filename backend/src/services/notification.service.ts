import { PrismaClient, NotificationType } from '@prisma/client'

const prisma = new PrismaClient()

export interface CreateNotificationParams {
  userId: string
  type: NotificationType
  title: string
  message: string
  link?: string
}

/**
 * Notification Service
 * Handles creation and delivery of notifications to users
 */
export class NotificationService {
  /**
   * Create a notification for a user
   */
  static async createNotification(params: CreateNotificationParams) {
    const { userId, type, title, message, link } = params

    return await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        link,
      },
    })
  }

  /**
   * Create a trade offer notification
   */
  static async notifyTradeOffer(
    listingOwnerId: string,
    offererUsername: string,
    listingTitle: string,
    offerId: string
  ) {
    return await this.createNotification({
      userId: listingOwnerId,
      type: NotificationType.TRADE_OFFER,
      title: 'New Trade Offer',
      message: `${offererUsername} made an offer on your listing "${listingTitle}"`,
      link: `/trades/offers/${offerId}`,
    })
  }

  /**
   * Create a trade accepted notification
   */
  static async notifyTradeAccepted(
    offererId: string,
    listingOwnerUsername: string,
    listingTitle: string,
    offerId: string
  ) {
    return await this.createNotification({
      userId: offererId,
      type: NotificationType.TRADE_ACCEPTED,
      title: 'Trade Offer Accepted',
      message: `${listingOwnerUsername} accepted your offer on "${listingTitle}"`,
      link: `/trades/offers/${offerId}`,
    })
  }

  /**
   * Create a trade declined notification
   */
  static async notifyTradeDeclined(
    offererId: string,
    listingOwnerUsername: string,
    listingTitle: string
  ) {
    return await this.createNotification({
      userId: offererId,
      type: NotificationType.TRADE_DECLINED,
      title: 'Trade Offer Declined',
      message: `${listingOwnerUsername} declined your offer on "${listingTitle}"`,
      link: '/trades/history',
    })
  }

  /**
   * Create a message notification
   */
  static async notifyMessage(
    recipientId: string,
    senderUsername: string,
    conversationId: string
  ) {
    return await this.createNotification({
      userId: recipientId,
      type: NotificationType.MESSAGE,
      title: 'New Message',
      message: `${senderUsername} sent you a message`,
      link: `/messages/${conversationId}`,
    })
  }

  /**
   * Create a wishlist match notification
   */
  static async notifyWishlistMatch(
    userId: string,
    cardName: string,
    listingId: string
  ) {
    return await this.createNotification({
      userId,
      type: NotificationType.WISHLIST_MATCH,
      title: 'Wishlist Match Found',
      message: `A listing for "${cardName}" from your wishlist is now available`,
      link: `/listings/${listingId}`,
    })
  }

  /**
   * Create a transaction complete notification
   */
  static async notifyTransactionComplete(
    userId: string,
    transactionId: string,
    isBuyer: boolean
  ) {
    return await this.createNotification({
      userId,
      type: NotificationType.TRANSACTION_COMPLETE,
      title: 'Transaction Complete',
      message: isBuyer
        ? 'Your purchase has been completed successfully'
        : 'Your sale has been completed successfully',
      link: `/transactions/${transactionId}`,
    })
  }

  /**
   * Create a review received notification
   */
  static async notifyReviewReceived(
    userId: string,
    reviewerUsername: string,
    rating: number
  ) {
    return await this.createNotification({
      userId,
      type: NotificationType.REVIEW_RECEIVED,
      title: 'New Review',
      message: `${reviewerUsername} left you a ${rating}-star review`,
      link: `/profile/${userId}`,
    })
  }

  /**
   * Get notifications for a user
   */
  static async getUserNotifications(userId: string, limit = 50) {
    return await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })
  }

  /**
   * Get unread notification count
   */
  static async getUnreadCount(userId: string) {
    return await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    })
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string, userId: string) {
    return await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        isRead: true,
      },
    })
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(userId: string) {
    return await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    })
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: string, userId: string) {
    return await prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId,
      },
    })
  }
}
