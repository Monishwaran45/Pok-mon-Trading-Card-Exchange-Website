import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken, JWTPayload } from '../utils/jwt'
import { prisma } from '../lib/prisma'

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload & {
        isVerified: boolean
        isAdmin: boolean
        suspendedUntil: Date | null
      }
    }
  }
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No token provided',
      })
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix

    // Verify token
    const payload = verifyAccessToken(token)

    // Get user from database to check current status
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        username: true,
        isVerified: true,
        isAdmin: true,
        suspendedUntil: true,
      },
    })

    if (!user) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'User not found',
      })
    }

    // Check if user is suspended
    if (user.suspendedUntil && user.suspendedUntil > new Date()) {
      return res.status(403).json({
        error: 'Account suspended',
        suspendedUntil: user.suspendedUntil,
      })
    }

    // Attach user to request
    req.user = {
      ...payload,
      isVerified: user.isVerified,
      isAdmin: user.isAdmin,
      suspendedUntil: user.suspendedUntil,
    }

    next()
  } catch (error) {
    if (error instanceof Error && error.message.includes('token')) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid or expired token',
      })
    }

    console.error('Authentication middleware error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Middleware to check if user is verified
 */
export function requireVerified(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required',
    })
  }

  if (!req.user.isVerified) {
    return res.status(403).json({
      error: 'Verification required',
      message: 'This action requires a verified account',
    })
  }

  next()
}

/**
 * Middleware to check if user is an admin
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required',
    })
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({
      error: 'Admin access required',
      message: 'This action requires administrator privileges',
    })
  }

  next()
}

/**
 * Optional authentication - attaches user if token is present but doesn't require it
 */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next() // No token, continue without user
    }

    const token = authHeader.substring(7)
    const payload = verifyAccessToken(token)

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        username: true,
        isVerified: true,
        isAdmin: true,
        suspendedUntil: true,
      },
    })

    if (user && (!user.suspendedUntil || user.suspendedUntil <= new Date())) {
      req.user = {
        ...payload,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin,
        suspendedUntil: user.suspendedUntil,
      }
    }

    next()
  } catch (error) {
    // If token is invalid, just continue without user
    next()
  }
}
