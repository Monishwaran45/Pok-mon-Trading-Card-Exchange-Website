import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

/**
 * Create a content report
 * POST /api/reports
 */
export async function createReport(req: Request, res: Response) {
  try {
    const { contentType, contentId, reportedUserId, reason, description } = req.body

    // Validate required fields
    if (!contentType || !contentId || !reason) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'contentType, contentId, and reason are required',
      })
    }

    // Validate content type
    const validContentTypes = ['listing', 'message', 'review', 'user']
    if (!validContentTypes.includes(contentType)) {
      return res.status(400).json({
        error: 'Invalid content type',
        message: `Content type must be one of: ${validContentTypes.join(', ')}`,
      })
    }

    // Verify content exists based on type
    let contentExists = false
    switch (contentType) {
      case 'listing':
        const listing = await prisma.cardListing.findUnique({
          where: { id: contentId },
        })
        contentExists = !!listing
        break
      case 'message':
        const message = await prisma.message.findUnique({
          where: { id: contentId },
        })
        contentExists = !!message
        break
      case 'review':
        const review = await prisma.review.findUnique({
          where: { id: contentId },
        })
        contentExists = !!review
        break
      case 'user':
        const user = await prisma.user.findUnique({
          where: { id: contentId },
        })
        contentExists = !!user
        break
    }

    if (!contentExists) {
      return res.status(404).json({
        error: 'Content not found',
        message: `${contentType} with id ${contentId} does not exist`,
      })
    }

    // Create report
    const report = await prisma.report.create({
      data: {
        reporterId: req.user!.userId,
        reportedUserId: reportedUserId || null,
        contentType,
        contentId,
        reason,
        description: description || '',
        status: 'PENDING',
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

    // Create notification for admins (in a real app, this would notify all admins)
    // For now, we'll just create a system notification
    await prisma.notification.create({
      data: {
        userId: req.user!.userId,
        type: 'SYSTEM',
        title: 'Report Submitted',
        message: `Your report for ${contentType} has been submitted and is under review.`,
      },
    })

    return res.status(201).json({
      message: 'Report created successfully',
      report,
    })
  } catch (error) {
    console.error('Create report error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get user's reports
 * GET /api/reports
 */
export async function getUserReports(req: Request, res: Response) {
  try {
    const { limit = '20', offset = '0' } = req.query

    // Get reports created by the user
    const reports = await prisma.report.findMany({
      where: {
        reporterId: req.user!.userId,
      },
      include: {
        reportedUser: {
          select: {
            id: true,
            username: true,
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
    const total = await prisma.report.count({
      where: {
        reporterId: req.user!.userId,
      },
    })

    return res.status(200).json({
      reports,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    })
  } catch (error) {
    console.error('Get user reports error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
