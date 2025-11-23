import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import { prisma } from '../lib/prisma'
import { generateTokens, verifyRefreshToken } from '../utils/jwt'
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  RegisterInput,
  LoginInput,
} from '../utils/validation'

const SALT_ROUNDS = 10

/**
 * Register a new user
 * POST /api/auth/register
 */
export async function register(req: Request, res: Response) {
  try {
    // Validate request body
    const validatedData = registerSchema.parse(req.body) as RegisterInput

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email: validatedData.email },
    })

    if (existingEmail) {
      return res.status(409).json({
        error: 'Email already registered',
        field: 'email',
      })
    }

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
      where: { username: validatedData.username },
    })

    if (existingUsername) {
      return res.status(409).json({
        error: 'Username already taken',
        field: 'username',
      })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validatedData.password, SALT_ROUNDS)

    // Create user
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        username: validatedData.username,
        passwordHash,
        bio: validatedData.bio,
      },
      select: {
        id: true,
        email: true,
        username: true,
        bio: true,
        profilePicture: true,
        isVerified: true,
        rating: true,
        totalTrades: true,
        createdAt: true,
      },
    })

    // Generate tokens
    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      username: user.username,
    })

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    return res.status(201).json({
      message: 'User registered successfully',
      user,
      accessToken: tokens.accessToken,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        details: error,
      })
    }

    console.error('Registration error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Login user
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response) {
  try {
    // Validate request body
    const validatedData = loginSchema.parse(req.body) as LoginInput

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    })

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    // Check if user is suspended
    if (user.suspendedUntil && user.suspendedUntil > new Date()) {
      return res.status(403).json({
        error: 'Account suspended',
        suspendedUntil: user.suspendedUntil,
      })
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(validatedData.password, user.passwordHash)

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    // Generate tokens
    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      username: user.username,
    })

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    // Return user data without password
    const { passwordHash: _, ...userWithoutPassword } = user

    return res.status(200).json({
      message: 'Login successful',
      user: userWithoutPassword,
      accessToken: tokens.accessToken,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Validation error',
        details: error,
      })
    }

    console.error('Login error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Logout user
 * POST /api/auth/logout
 */
export async function logout(_req: Request, res: Response) {
  try {
    // Clear refresh token cookie
    res.clearCookie('refreshToken')

    return res.status(200).json({
      message: 'Logout successful',
    })
  } catch (error) {
    console.error('Logout error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export async function refreshToken(req: Request, res: Response) {
  try {
    // Get refresh token from cookie or body
    const refreshTokenValue = req.cookies.refreshToken || req.body.refreshToken

    if (!refreshTokenValue) {
      return res.status(401).json({
        error: 'Refresh token required',
      })
    }

    // Validate refresh token format
    refreshTokenSchema.parse({ refreshToken: refreshTokenValue })

    // Verify refresh token
    const payload = verifyRefreshToken(refreshTokenValue)

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        username: true,
        suspendedUntil: true,
      },
    })

    if (!user) {
      return res.status(401).json({
        error: 'User not found',
      })
    }

    // Check if user is suspended
    if (user.suspendedUntil && user.suspendedUntil > new Date()) {
      return res.status(403).json({
        error: 'Account suspended',
        suspendedUntil: user.suspendedUntil,
      })
    }

    // Generate new tokens
    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      username: user.username,
    })

    // Set new refresh token as HTTP-only cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    return res.status(200).json({
      message: 'Token refreshed successfully',
      accessToken: tokens.accessToken,
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('token')) {
      return res.status(401).json({
        error: 'Invalid or expired refresh token',
      })
    }

    console.error('Token refresh error:', error)
    return res.status(500).json({
      error: 'Internal server error',
    })
  }
}
