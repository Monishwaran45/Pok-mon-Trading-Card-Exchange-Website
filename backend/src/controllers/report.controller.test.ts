import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import request from 'supertest'
import app from '../index'
import { prisma } from '../lib/prisma'
import { generateAccessToken } from '../utils/jwt'

describe('Report Controller', () => {
  let testUser: any
  let testToken: string

  beforeEach(async () => {
    // Clean up database
    await prisma.report.deleteMany()
    await prisma.notification.deleteMany()
    await prisma.user.deleteMany()

    // Create test user
    testUser = await prisma.user.create({
      data: {
        email: 'test@test.com',
        username: 'testuser',
        passwordHash: 'hashedpassword',
        isVerified: true,
      },
    })

    // Generate token
    testToken = generateAccessToken({
      userId: testUser.id,
      email: testUser.email,
      username: testUser.username,
    })
  })

  afterEach(async () => {
    await prisma.report.deleteMany()
    await prisma.notification.deleteMany()
    await prisma.user.deleteMany()
  })

  describe('POST /api/reports', () => {
    it('should create a report for user content', async () => {
      const reportData = {
        contentType: 'user',
        contentId: testUser.id,
        reason: 'Inappropriate behavior',
        description: 'User was being rude',
      }

      const response = await request(app)
        .post('/api/reports')
        .set('Authorization', `Bearer ${testToken}`)
        .send(reportData)

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('message', 'Report created successfully')
      expect(response.body.report).toHaveProperty('contentType', 'user')
      expect(response.body.report).toHaveProperty('status', 'PENDING')
    })

    it('should reject report without authentication', async () => {
      const reportData = {
        contentType: 'user',
        contentId: testUser.id,
        reason: 'Test reason',
      }

      const response = await request(app).post('/api/reports').send(reportData)

      expect(response.status).toBe(401)
    })

    it('should reject report with invalid content type', async () => {
      const reportData = {
        contentType: 'invalid',
        contentId: testUser.id,
        reason: 'Test reason',
      }

      const response = await request(app)
        .post('/api/reports')
        .set('Authorization', `Bearer ${testToken}`)
        .send(reportData)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Invalid content type')
    })

    it('should reject report for non-existent content', async () => {
      const reportData = {
        contentType: 'user',
        contentId: 'non-existent-id',
        reason: 'Test reason',
      }

      const response = await request(app)
        .post('/api/reports')
        .set('Authorization', `Bearer ${testToken}`)
        .send(reportData)

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'Content not found')
    })
  })

  describe('GET /api/reports', () => {
    it('should get user reports', async () => {
      // Create a report
      await prisma.report.create({
        data: {
          reporterId: testUser.id,
          contentType: 'user',
          contentId: testUser.id,
          reason: 'Test reason',
          description: 'Test description',
        },
      })

      const response = await request(app)
        .get('/api/reports')
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('reports')
      expect(response.body.reports).toHaveLength(1)
    })

    it('should reject without authentication', async () => {
      const response = await request(app).get('/api/reports')

      expect(response.status).toBe(401)
    })
  })
})
