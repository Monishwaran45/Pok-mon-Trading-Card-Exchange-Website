import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'

// Validation schemas
const sendMessageSchema = z.object({
  recipientId: z.string().uuid('Invalid recipient ID'),
  content: z.string().min(1, 'Message content is required').max(2000),
  transactionId: z.string().uuid('Invalid transaction ID').optional(),
})

/**
 * Get user's conversations
 * GET /api/messages/conversations
 */
export async function getConversations(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Get all unique conversation IDs where user is sender or recipient
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: req.user.userId }, { recipientId: req.user.userId }],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
      },
    })

    // Group messages by conversation ID and get the latest message for each
    const conversationMap = new Map<string, any>()

    for (const message of messages) {
      if (!conversationMap.has(message.conversationId)) {
        // Get the other user in the conversation
        const otherUserId =
          message.senderId === req.user.userId ? message.recipientId : message.senderId

        const otherUser = await prisma.user.findUnique({
          where: { id: otherUserId },
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        })

        // Count unread messages in this conversation
        const unreadCount = await prisma.message.count({
          where: {
            conversationId: message.conversationId,
            recipientId: req.user.userId,
            isRead: false,
          },
        })

        conversationMap.set(message.conversationId, {
          conversationId: message.conversationId,
          otherUser,
          lastMessage: message,
          unreadCount,
          transactionId: message.transactionId,
        })
      }
    }

    const conversations = Array.from(conversationMap.values())

    return res.status(200).json({
      conversations,
    })
  } catch (error) {
    console.error('Get conversations error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get messages in a conversation
 * GET /api/messages/conversations/:id
 */
export async function getConversationMessages(req: Request, res: Response) {
  try {
    const { id: conversationId } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Verify user is part of this conversation
    const conversationMessage = await prisma.message.findFirst({
      where: {
        conversationId,
        OR: [{ senderId: req.user.userId }, { recipientId: req.user.userId }],
      },
    })

    if (!conversationMessage) {
      return res.status(404).json({
        error: 'Conversation not found',
        message: 'You do not have access to this conversation',
      })
    }

    // Get all messages in the conversation
    const messages = await prisma.message.findMany({
      where: {
        conversationId,
      },
      orderBy: {
        createdAt: 'asc',
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
      },
    })

    // Mark unread messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        recipientId: req.user.userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    })

    return res.status(200).json({
      messages,
    })
  } catch (error) {
    console.error('Get conversation messages error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Send a message
 * POST /api/messages
 */
export async function sendMessage(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Validate request body
    const validatedData = sendMessageSchema.parse(req.body)

    // Prevent sending messages to self
    if (validatedData.recipientId === req.user.userId) {
      return res.status(400).json({
        error: 'Invalid operation',
        message: 'You cannot send messages to yourself',
      })
    }

    // Verify recipient exists
    const recipient = await prisma.user.findUnique({
      where: { id: validatedData.recipientId },
      select: {
        id: true,
        username: true,
      },
    })

    if (!recipient) {
      return res.status(404).json({
        error: 'Recipient not found',
      })
    }

    // Check if either user has blocked the other
    const blockExists = await prisma.blockedUser.findFirst({
      where: {
        OR: [
          {
            blockerId: req.user.userId,
            blockedId: validatedData.recipientId,
          },
          {
            blockerId: validatedData.recipientId,
            blockedId: req.user.userId,
          },
        ],
      },
    })

    if (blockExists) {
      return res.status(403).json({
        error: 'Cannot send message',
        message: 'You cannot send messages to this user',
      })
    }

    // Generate conversation ID (consistent for both users)
    const conversationId = [req.user.userId, validatedData.recipientId].sort().join('-')

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: req.user.userId,
        recipientId: validatedData.recipientId,
        content: validatedData.content,
        transactionId: validatedData.transactionId,
        isRead: false,
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
      },
    })

    // Create notification for recipient
    await prisma.notification.create({
      data: {
        userId: validatedData.recipientId,
        type: 'MESSAGE',
        title: 'New Message',
        message: `${req.user.username} sent you a message`,
        link: `/messages/${conversationId}`,
        isRead: false,
      },
    })

    return res.status(201).json({
      message: 'Message sent successfully',
      data: message,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }

    console.error('Send message error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Mark message as read
 * PUT /api/messages/:id/read
 */
export async function markMessageAsRead(req: Request, res: Response) {
  try {
    const { id } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Get message
    const message = await prisma.message.findUnique({
      where: { id },
    })

    if (!message) {
      return res.status(404).json({
        error: 'Message not found',
      })
    }

    // Only recipient can mark as read
    if (message.recipientId !== req.user.userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only mark your own messages as read',
      })
    }

    // Update message
    const updatedMessage = await prisma.message.update({
      where: { id },
      data: {
        isRead: true,
      },
    })

    return res.status(200).json({
      message: 'Message marked as read',
      data: updatedMessage,
    })
  } catch (error) {
    console.error('Mark message as read error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
