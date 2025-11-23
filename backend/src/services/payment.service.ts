import { prisma } from '../lib/prisma'
import { Prisma } from '@prisma/client'

/**
 * Process payment for a transaction
 * In a real implementation, this would integrate with Stripe API
 */
export async function processPayment(
  transactionId: string,
  _paymentMethodId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        buyer: {
          select: {
            id: true,
            username: true,
            email: true,
            totalTrades: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            totalTrades: true,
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
      return { success: false, error: 'Transaction not found' }
    }

    if (transaction.status !== 'PENDING') {
      return { success: false, error: 'Transaction is not pending' }
    }

    // In a real implementation, this would call Stripe API
    // For now, we'll simulate a successful payment
    // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
    // const paymentIntent = await stripe.paymentIntents.create({
    //   amount: Math.round(transaction.amount * 100), // Convert to cents
    //   currency: 'usd',
    //   payment_method: paymentMethodId,
    //   confirm: true,
    // })

    // Simulate payment processing
    const paymentSuccessful = true // In real implementation, check paymentIntent.status

    if (!paymentSuccessful) {
      return { success: false, error: 'Payment failed' }
    }

    // Update transaction and related records
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Update transaction status
      await tx.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      })

      // Update listing status
      await tx.cardListing.update({
        where: { id: transaction.listingId },
        data: {
          status: 'SOLD',
        },
      })

      // Update both users' trade counts
      await tx.user.update({
        where: { id: transaction.buyerId },
        data: {
          totalTrades: transaction.buyer.totalTrades + 1,
        },
      })

      await tx.user.update({
        where: { id: transaction.sellerId },
        data: {
          totalTrades: transaction.seller.totalTrades + 1,
        },
      })

      // Create notifications for both parties
      await tx.notification.create({
        data: {
          userId: transaction.buyerId,
          type: 'TRANSACTION_COMPLETE',
          title: 'Payment Successful',
          message: `Your payment for ${transaction.listing.title} was successful`,
          link: `/transactions/${transactionId}`,
          isRead: false,
        },
      })

      await tx.notification.create({
        data: {
          userId: transaction.sellerId,
          type: 'TRANSACTION_COMPLETE',
          title: 'Payment Received',
          message: `You received payment for ${transaction.listing.title}`,
          link: `/transactions/${transactionId}`,
          isRead: false,
        },
      })

      // Prompt both users to leave reviews
      await tx.notification.create({
        data: {
          userId: transaction.buyerId,
          type: 'SYSTEM',
          title: 'Leave a Review',
          message: `How was your experience with ${transaction.seller.username}? Leave a review!`,
          link: `/transactions/${transactionId}`,
          isRead: false,
        },
      })

      await tx.notification.create({
        data: {
          userId: transaction.sellerId,
          type: 'SYSTEM',
          title: 'Leave a Review',
          message: `How was your experience with ${transaction.buyer.username}? Leave a review!`,
          link: `/transactions/${transactionId}`,
          isRead: false,
        },
      })
    })

    return { success: true }
  } catch (error) {
    console.error('Payment processing error:', error)
    return { success: false, error: 'Payment processing failed' }
  }
}

/**
 * Handle Stripe webhook events
 * This would be called by Stripe when payment events occur
 */
export async function handlePaymentWebhook(event: any): Promise<void> {
  try {
    // In a real implementation, verify webhook signature
    // const sig = req.headers['stripe-signature']
    // const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret)

    switch (event.type) {
      case 'payment_intent.succeeded':
        // Handle successful payment
        const paymentIntent = event.data.object
        const transactionId = paymentIntent.metadata.transactionId

        if (transactionId) {
          await processPayment(transactionId, paymentIntent.payment_method)
        }
        break

      case 'payment_intent.payment_failed':
        // Handle failed payment
        const failedPayment = event.data.object
        const failedTransactionId = failedPayment.metadata.transactionId

        if (failedTransactionId) {
          await prisma.transaction.update({
            where: { id: failedTransactionId },
            data: {
              status: 'PENDING',
            },
          })

          // Notify buyer of failure
          const transaction = await prisma.transaction.findUnique({
            where: { id: failedTransactionId },
            include: {
              listing: true,
            },
          })

          if (transaction) {
            await prisma.notification.create({
              data: {
                userId: transaction.buyerId,
                type: 'SYSTEM',
                title: 'Payment Failed',
                message: `Your payment for ${transaction.listing.title} failed. Please try again.`,
                link: `/transactions/${failedTransactionId}`,
                isRead: false,
              },
            })
          }
        }
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
  } catch (error) {
    console.error('Webhook handling error:', error)
    throw error
  }
}
