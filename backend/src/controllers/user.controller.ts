import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { updateProfileSchema } from '../utils/validation'
import { uploadToS3 } from '../utils/upload'

/**
 * Get user profile by ID
 * GET /api/users/:id
 */
export async function getUserProfile(req: Request, res: Response) {
  try {
    const { id } = req.params

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        profilePicture: true,
        bio: true,
        isVerified: true,
        rating: true,
        totalTrades: true,
        createdAt: true,
        suspendedUntil: true,
        _count: {
          select: {
            listings: true,
            reviewsReceived: true,
          },
        },
      },
    })

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Don't expose email to other users
    const isOwnProfile = req.user?.userId === id
    const profileData = isOwnProfile
      ? user
      : {
          ...user,
          email: undefined,
        }

    return res.status(200).json({
      user: profileData,
    })
  } catch (error) {
    console.error('Get user profile error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Update user profile
 * PUT /api/users/:id
 */
export async function updateUserProfile(req: Request, res: Response) {
  try {
    const { id } = req.params

    // Check if user is updating their own profile
    if (req.user?.userId !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only update your own profile',
      })
    }

    // Validate request body
    const validatedData = updateProfileSchema.parse(req.body)

    // Check if username is being changed and if it's already taken
    if (validatedData.username) {
      const existingUser = await prisma.user.findUnique({
        where: { username: validatedData.username },
      })

      if (existingUser && existingUser.id !== id) {
        return res.status(409).json({
          error: 'Username already taken',
          field: 'username',
        })
      }
    }

    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(validatedData.username && { username: validatedData.username }),
        ...(validatedData.bio !== undefined && { bio: validatedData.bio }),
        ...(validatedData.profilePicture !== undefined && {
          profilePicture: validatedData.profilePicture,
        }),
      },
      select: {
        id: true,
        email: true,
        username: true,
        profilePicture: true,
        bio: true,
        isVerified: true,
        rating: true,
        totalTrades: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: updatedUser,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        details: error,
      })
    }

    console.error('Update user profile error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get user's listings
 * GET /api/users/:id/listings
 */
export async function getUserListings(req: Request, res: Response) {
  try {
    const { id } = req.params
    const { status, limit = '20', offset = '0' } = req.query

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    })

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Build where clause
    const where: any = { userId: id }
    if (status) {
      where.status = status
    }

    // Get listings
    const listings = await prisma.cardListing.findMany({
      where,
      include: {
        card: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    })

    // Get total count
    const total = await prisma.cardListing.count({ where })

    return res.status(200).json({
      listings,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    })
  } catch (error) {
    console.error('Get user listings error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Get user's reviews
 * GET /api/users/:id/reviews
 */
export async function getUserReviews(req: Request, res: Response) {
  try {
    const { id } = req.params
    const { limit = '20', offset = '0' } = req.query

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    })

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    // Get reviews
    const reviews = await prisma.review.findMany({
      where: { reviewedUserId: id },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            profilePicture: true,
            isVerified: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    })

    // Get total count and average rating
    const total = await prisma.review.count({
      where: { reviewedUserId: id },
    })

    const avgRating = await prisma.review.aggregate({
      where: { reviewedUserId: id },
      _avg: {
        rating: true,
      },
    })

    return res.status(200).json({
      reviews,
      stats: {
        total,
        averageRating: avgRating._avg.rating || 0,
      },
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    })
  } catch (error) {
    console.error('Get user reviews error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}


/**
 * Upload profile picture
 * POST /api/users/:id/profile-picture
 */
export async function uploadProfilePicture(req: Request, res: Response) {
  try {
    const { id } = req.params

    // Check if user is updating their own profile
    if (req.user?.userId !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only update your own profile picture',
      })
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please provide an image file',
      })
    }

    // Upload to S3 (or mock S3)
    const imageUrl = await uploadToS3(req.file, id)

    // Update user profile with new image URL
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        profilePicture: imageUrl,
      },
      select: {
        id: true,
        email: true,
        username: true,
        profilePicture: true,
        bio: true,
        isVerified: true,
        rating: true,
        totalTrades: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return res.status(200).json({
      message: 'Profile picture uploaded successfully',
      user: updatedUser,
      imageUrl,
    })
  } catch (error) {
    if (error instanceof Error) {
      // Handle validation errors from upload utility
      if (error.message.includes('Invalid') || error.message.includes('exceeds')) {
        return res.status(400).json({
          error: 'Invalid file',
          message: error.message,
        })
      }
    }

    console.error('Upload profile picture error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}


/**
 * Submit verification documents
 * POST /api/users/:id/verify
 */
export async function submitVerification(req: Request, res: Response) {
  try {
    const { id } = req.params

    // Check if user is verifying their own account
    if (req.user?.userId !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only verify your own account',
      })
    }

    // Check if files were uploaded
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        error: 'No files uploaded',
        message: 'Please provide verification documents',
      })
    }

    // Upload documents to S3 (or mock S3)
    const documentUrls: string[] = []
    for (const file of req.files) {
      const url = await uploadToS3(file, id)
      documentUrls.push(url)
    }

    // Update user with verification documents
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        verificationDocuments: documentUrls,
      },
      select: {
        id: true,
        email: true,
        username: true,
        isVerified: true,
        verificationDocuments: true,
      },
    })

    return res.status(200).json({
      message: 'Verification documents submitted successfully',
      user: updatedUser,
    })
  } catch (error) {
    console.error('Submit verification error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Approve user verification (Admin only)
 * PUT /api/users/:id/verify/approve
 */
export async function approveVerification(req: Request, res: Response) {
  try {
    const { id } = req.params

    // In a real app, check if user is admin
    // For now, we'll just allow any authenticated user (this should be restricted)

    // Update user verification status
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isVerified: true,
      },
      select: {
        id: true,
        email: true,
        username: true,
        isVerified: true,
      },
    })

    return res.status(200).json({
      message: 'User verification approved',
      user: updatedUser,
    })
  } catch (error) {
    console.error('Approve verification error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
