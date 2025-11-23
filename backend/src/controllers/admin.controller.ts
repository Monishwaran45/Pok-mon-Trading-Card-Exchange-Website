import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

/**
 * Get all reports for admin review
 * GET /api/admin/reports
 */
export async function getReports(req: Request, res: Response) {
  try {
    const { status, limit = '20', offset = '0' } = req.query

    // Build where clause
    const where: any = {}
    if (status) {
      where.status = status
    }

    // Get reports
    const reports = await prisma.report.findMany({
      where,
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        reportedUser: {
          select: {
            id: true,
            username: true,
            email: true,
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
    const total = await prisma.report.count({ where })

    return res.status(200).json({
      reports,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    })
  } catch (error) {
    console.error('Get reports error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Resolve a report
 * PUT /api/admin/reports/:id
 */
export async function resolveReport(req: Request, res: Response) {
  try {
    const { id } = req.params
    const { status } = req.body

    // Validate status
    if (!['REVIEWED', 'RESOLVED', 'DISMISSED'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status',
        message: 'Status must be REVIEWED, RESOLVED, or DISMISSED',
      })
    }

    // Check if report exists
    const report = await prisma.report.findUnique({
      where: { id },
    })

    if (!report) {
      return res.status(404).json({
        error: 'Report not found',
      })
    }

    // Update report status
    const updatedReport = await prisma.report.update({
      where: { id },
      data: {
        status,
        resolvedAt: new Date(),
      },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        reportedUser: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    })

    return res.status(200).json({
      message: 'Report resolved successfully',
      report: updatedReport,
    })
  } catch (error) {
    console.error('Resolve report error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Suspend a user account
 * PUT /api/admin/users/:id/suspend
 */
export async function suspendUser(req: Request, res: Response) {
  try {
    const { id } = req.params
    const { duration, reason } = req.body

    // Validate duration
    if (!duration || typeof duration !== 'number' || duration <= 0) {
      return res.status(400).json({
        error: 'Invalid duration',
        message: 'Duration must be a positive number (in days)',
      })
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, email: true },
    })

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Calculate suspension end date
    const suspendedUntil = new Date()
    suspendedUntil.setDate(suspendedUntil.getDate() + duration)

    // Update user suspension status
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        suspendedUntil,
      },
      select: {
        id: true,
        username: true,
        email: true,
        suspendedUntil: true,
      },
    })

    // Create notification for suspended user
    await prisma.notification.create({
      data: {
        userId: id,
        type: 'SYSTEM',
        title: 'Account Suspended',
        message: reason || `Your account has been suspended until ${suspendedUntil.toISOString()}`,
      },
    })

    return res.status(200).json({
      message: 'User suspended successfully',
      user: updatedUser,
    })
  } catch (error) {
    console.error('Suspend user error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Verify a user's identity
 * PUT /api/admin/users/:id/verify
 */
export async function verifyUser(req: Request, res: Response) {
  try {
    const { id } = req.params

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        isVerified: true,
        verificationDocuments: true,
      },
    })

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Check if user has submitted verification documents
    if (!user.verificationDocuments || user.verificationDocuments.length === 0) {
      return res.status(400).json({
        error: 'No verification documents',
        message: 'User has not submitted verification documents',
      })
    }

    // Update user verification status
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isVerified: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        isVerified: true,
      },
    })

    // Create notification for verified user
    await prisma.notification.create({
      data: {
        userId: id,
        type: 'SYSTEM',
        title: 'Account Verified',
        message: 'Your account has been verified! You now have a verified badge on your profile.',
      },
    })

    return res.status(200).json({
      message: 'User verified successfully',
      user: updatedUser,
    })
  } catch (error) {
    console.error('Verify user error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
