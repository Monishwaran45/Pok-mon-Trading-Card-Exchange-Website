import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import express, { Router } from 'express'
import { authenticate, requireVerified } from './auth.middleware'
import { prisma } from '../test/setup'
import { generateAccessToken } from '../utils/jwt'
import cookieParser from 'cookie-parser'

// Create a test app with auth middleware routes
const createTestApp = () => {
  const testApp = express()
  testApp.use(express.json())
  testApp.use(cookieParser())
  
  const testRouter = Router()
  testRouter.get('/protected', authenticate, (_req, res) => {
    res.json({ message: 'Access granted' })
  })
  testRouter.get('/verified-only', authenticate, requireVerified, (_req, res) => {
    res.json({ message: 'Verified access granted' })
  })
  
  testApp.use('/test', testRouter)
  
  return testApp
}

const testApp = createTestApp()

describe('Authentication Middleware', () => {
  let testUser: any
  let testToken: string

  beforeEach(async () => {
    // Create a test user
    testUser = await prisma.user.create({
      data: {
        email: 'authtest@example.com',
        username: 'authtest',
        passwordHash: 'hashedpassword',
        isVerified: true,
      },
    })

    // Generate a valid token
    testToken = generateAccessToken({
      userId: testUser.id,
      email: testUser.email,
      username: testUser.username,
    })
  })

  describe('authenticate middleware', () => {
    it('should allow access with valid token', async () => {
      const response = await request(testApp)
        .get('/test/protected')
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'Access granted')
    })

    it('should reject access without token', async () => {
      const response = await request(testApp).get('/test/protected')

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error', 'Authentication required')
    })

    it('should reject access with invalid token', async () => {
      const response = await request(testApp)
        .get('/test/protected')
        .set('Authorization', 'Bearer invalid-token')

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error', 'Authentication failed')
    })

    it('should reject access for suspended user', async () => {
      // Suspend the user
      await prisma.user.update({
        where: { id: testUser.id },
        data: {
          suspendedUntil: new Date(Date.now() + 24 * 60 * 60 * 1000), // Suspended for 1 day
        },
      })

      const response = await request(testApp)
        .get('/test/protected')
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.status).toBe(403)
      expect(response.body).toHaveProperty('error', 'Account suspended')
    })

    it('should reject access for non-existent user', async () => {
      // Delete the user
      await prisma.user.delete({
        where: { id: testUser.id },
      })

      const response = await request(testApp)
        .get('/test/protected')
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('message', 'User not found')
    })
  })

  describe('requireVerified middleware', () => {
    it('should allow access for verified user', async () => {
      const response = await request(testApp)
        .get('/test/verified-only')
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'Verified access granted')
    })

    it('should reject access for unverified user', async () => {
      // Create unverified user
      const unverifiedUser = await prisma.user.create({
        data: {
          email: 'unverified@example.com',
          username: 'unverified',
          passwordHash: 'hashedpassword',
          isVerified: false,
        },
      })

      const unverifiedToken = generateAccessToken({
        userId: unverifiedUser.id,
        email: unverifiedUser.email,
        username: unverifiedUser.username,
      })

      const response = await request(testApp)
        .get('/test/verified-only')
        .set('Authorization', `Bearer ${unverifiedToken}`)

      expect(response.status).toBe(403)
      expect(response.body).toHaveProperty('error', 'Verification required')
    })
  })
})
