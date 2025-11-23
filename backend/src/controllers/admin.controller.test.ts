import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import request from 'supertest'
import app from '../index'
import { prisma } from '../lib/prisma'
import { generateAccessToken } from '../utils/jwt'

describe('Admin Controller', () => {
  let adminUser: any
  let regularUser: any
  let adminToken: string
  let regularToken: string

  beforeEach(async () => {
    // Clean up database
    await prisma.report.deleteMany()
    await prisma.notification.deleteMany()
    await prisma.user.deleteMany()

    // Create admin user
    adminUser = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        username: 'adminuser',
        passwordHash: 'hashedpassword',
        isAdmin: true,
        isVerified: true,
      },
    })

    // Create regular user
    regularUser = await prisma.user.create({
      data: {
        email: 'user@test.com',
        username: 'regularuser',
        passwordHash: 'hashedpassword',
        isAdmin: false,
        isVerified: true,
      },
    })

    // Generate tokens
    adminToken = generateAccessToken({
      userId: adminUser.id,
      email: adminUser.email,
      username: adminUser.username,
    })
    regularToken = generateAccessToken({
      userId: regularUser.id,
      email: regularUser.email,
      username: regularUser.username,
    })
  })

  afterEach(async () => {
    await prisma.report.deleteMany()
    await prisma.notification.deleteMany()
    await prisma.user.deleteMany()
  })

  describe('GET /api/admin/reports', () => {
    it('should allow admin to get reports', async () => {
      // Create a report
      await prisma.report.create({
        data: {
          reporterId: regularUser.id,
          contentType: 'user',
          contentId: regularUser.id,
          reason: 'Test reason',
          description: 'Test description',
        },
      })

      const response = await request(app)
        .get('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('reports')
      expect(response.body.reports).toHaveLength(1)
    })

    it('should reject non-admin access', async () => {
      const response = await request(app)
        .get('/api/admin/reports')
        .set('Authorization', `Bearer ${regularToken}`)

      expect(response.status).toBe(403)
      expect(response.body).toHaveProperty('error', 'Admin access required')
    })
  })

  describe('PUT /api/admin/users/:id/suspend', () => {
    it('should allow admin to suspend user', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${regularUser.id}/suspend`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          duration: 7,
          reason: 'Violation of terms',
        })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'User suspended successfully')
      expect(response.body.user).toHaveProperty('suspendedUntil')
    })

    it('should reject non-admin suspension', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${regularUser.id}/suspend`)
        .set('Authorization', `Bearer ${regularToken}`)
        .send({
          duration: 7,
          reason: 'Violation of terms',
        })

      expect(response.status).toBe(403)
    })
  })

  describe('PUT /api/admin/users/:id/verify', () => {
    it('should allow admin to verify user', async () => {
      // Add verification documents
      await prisma.user.update({
        where: { id: regularUser.id },
        data: {
          verificationDocuments: ['doc1.pdf', 'doc2.pdf'],
        },
      })

      const response = await request(app)
        .put(`/api/admin/users/${regularUser.id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'User verified successfully')
      expect(response.body.user.isVerified).toBe(true)
    })

    it('should reject verification without documents', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${regularUser.id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'No verification documents')
    })
  })
})
