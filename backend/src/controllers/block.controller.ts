import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

/**
 * Block a user
 * POST /api/users/:id/block
 */
export async function blockUser(req: Request, res: Response) {
  try {
    const { id: blockedId } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Prevent blocking self
    if (blockedId === req.user.userId) {
      return res.status(400).json({
        error: 'Invalid operation',
        message: 'You cannot block yourself',
      })
    }

    // Verify user to block exists
    const userToBlock = await prisma.user.findUnique({
      where: { id: blockedId },
      select: {
        id: true,
        username: true,
      },
    })

    if (!userToBlock) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Check if already blocked
    const existingBlock = await prisma.blockedUser.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: req.user.userId,
          blockedId,
        },
      },
    })

    if (existingBlock) {
      return res.status(400).json({
        error: 'User already blocked',
        message: 'You have already blocked this user',
      })
    }

    // Create block
    const block = await prisma.blockedUser.create({
      data: {
        blockerId: req.user.userId,
        blockedId,
      },
    })

    return res.status(201).json({
      message: 'User blocked successfully',
      block,
    })
  } catch (error) {
    console.error('Block user error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Unblock a user
 * DELETE /api/users/:id/block
 */
export async function unblockUser(req: Request, res: Response) {
  try {
    const { id: blockedId } = req.params

    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    // Check if block exists
    const existingBlock = await prisma.blockedUser.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: req.user.userId,
          blockedId,
        },
      },
    })

    if (!existingBlock) {
      return res.status(404).json({
        error: 'Block not found',
        message: 'You have not blocked this user',
      })
    }

    // Remove block
    await prisma.blockedUser.delete({
      where: {
        blockerId_blockedId: {
          blockerId: req.user.userId,
          blockedId,
        },
      },
    })

    return res.status(200).json({
      message: 'User unblocked successfully',
    })
  } catch (error) {
    console.error('Unblock user error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get list of blocked users
 * GET /api/users/blocked
 */
export async function getBlockedUsers(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      })
    }

    const blockedUsers = await prisma.blockedUser.findMany({
      where: {
        blockerId: req.user.userId,
      },
      include: {
        blocked: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return res.status(200).json({
      blockedUsers: blockedUsers.map((block: typeof blockedUsers[0]) => ({
        id: block.id,
        blockedAt: block.createdAt,
        user: block.blocked,
      })),
    })
  } catch (error) {
    console.error('Get blocked users error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
