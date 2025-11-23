import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../index'
import { prisma } from '../test/setup'
import { generateAccessToken } from '../utils/jwt'

describe('User Controller', () => {
  let testUser: any
  let testToken: string
  let otherUser: any
  let otherToken: string

  beforeEach(async () => {
    // Create test users
    testUser = await prisma.user.create({
      data: {
        email: 'profiletest@example.com',
        username: 'profiletest',
        passwordHash: 'hashedpassword',
        bio: 'Test bio',
        isVerified: true,
        rating: 4.5,
        totalTrades: 10,
      },
    })

    testToken = generateAccessToken({
      userId: testUser.id,
      email: testUser.email,
      username: testUser.username,
    })

    otherUser = await prisma.user.create({
      data: {
        email: 'other@example.com',
        username: 'otheruser',
        passwordHash: 'hashedpassword',
      },
    })

    otherToken = generateAccessToken({
      userId: otherUser.id,
      email: otherUser.email,
      username: otherUser.username,
    })
  })

  describe('GET /api/users/:id', () => {
    it('should get user profile', async () => {
      const response = await request(app).get(`/api/users/${testUser.id}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('user')
      expect(response.body.user.username).toBe('profiletest')
      expect(response.body.user.bio).toBe('Test bio')
      expect(response.body.user.rating).toBe(4.5)
      expect(response.body.user).not.toHaveProperty('passwordHash')
    })

    it('should not expose email to other users', async () => {
      const response = await request(app).get(`/api/users/${testUser.id}`)

      expect(response.body.user).not.toHaveProperty('email')
    })

    it('should expose email to own profile', async () => {
      const response = await request(app)
        .get(`/api/users/${testUser.id}`)
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.body.user).toHaveProperty('email', testUser.email)
    })

    it('should return 404 for non-existent user', async () => {
      const response = await request(app).get('/api/users/non-existent-id')

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'User not found')
    })
  })

  describe('PUT /api/users/:id', () => {
    it('should update own profile', async () => {
      const updateData = {
        username: 'updatedusername',
        bio: 'Updated bio',
      }

      const response = await request(app)
        .put(`/api/users/${testUser.id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send(updateData)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'Profile updated successfully')
      expect(response.body.user.username).toBe('updatedusername')
      expect(response.body.user.bio).toBe('Updated bio')

      // Verify in database
      const updatedUser = await prisma.user.findUnique({
        where: { id: testUser.id },
      })
      expect(updatedUser?.username).toBe('updatedusername')
      expect(updatedUser?.bio).toBe('Updated bio')
    })

    it('should reject update without authentication', async () => {
      const response = await request(app).put(`/api/users/${testUser.id}`).send({
        bio: 'New bio',
      })

      expect(response.status).toBe(401)
    })

    it('should reject update of other user profile', async () => {
      const response = await request(app)
        .put(`/api/users/${testUser.id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          bio: 'Trying to update someone else',
        })

      expect(response.status).toBe(403)
      expect(response.body).toHaveProperty('error', 'Forbidden')
    })

    it('should reject duplicate username', async () => {
      const response = await request(app)
        .put(`/api/users/${testUser.id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          username: 'otheruser', // Already taken by otherUser
        })

      expect(response.status).toBe(409)
      expect(response.body).toHaveProperty('error', 'Username already taken')
    })

    it('should reject invalid username', async () => {
      const response = await request(app)
        .put(`/api/users/${testUser.id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          username: 'ab', // Too short
        })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Validation error')
    })
  })

  describe('GET /api/users/:id/listings', () => {
    beforeEach(async () => {
      // Create a card
      const card = await prisma.card.create({
        data: {
          name: 'Test Card',
          set: 'Test Set',
          cardNumber: '001',
          rarity: 'Rare',
          type: ['Fire'],
          imageUrl: 'https://example.com/card.png',
          releaseYear: 2024,
        },
      })

      // Create listings
      await prisma.cardListing.createMany({
        data: [
          {
            userId: testUser.id,
            cardId: card.id,
            title: 'Listing 1',
            description: 'Description 1',
            condition: 'MINT',
            price: 100,
            images: [],
            status: 'ACTIVE',
          },
          {
            userId: testUser.id,
            cardId: card.id,
            title: 'Listing 2',
            description: 'Description 2',
            condition: 'NEAR_MINT',
            price: 80,
            images: [],
            status: 'SOLD',
          },
        ],
      })
    })

    it('should get user listings', async () => {
      const response = await request(app).get(`/api/users/${testUser.id}/listings`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('listings')
      expect(response.body.listings).toHaveLength(2)
      expect(response.body).toHaveProperty('pagination')
      expect(response.body.pagination.total).toBe(2)
    })

    it('should filter listings by status', async () => {
      const response = await request(app).get(
        `/api/users/${testUser.id}/listings?status=ACTIVE`
      )

      expect(response.status).toBe(200)
      expect(response.body.listings).toHaveLength(1)
      expect(response.body.listings[0].status).toBe('ACTIVE')
    })

    it('should return 404 for non-existent user', async () => {
      const response = await request(app).get('/api/users/non-existent-id/listings')

      expect(response.status).toBe(404)
    })
  })

  describe('GET /api/users/:id/reviews', () => {
    beforeEach(async () => {
      // Create a transaction
      const card = await prisma.card.create({
        data: {
          name: 'Review Card',
          set: 'Test Set',
          cardNumber: '002',
          rarity: 'Common',
          type: ['Water'],
          imageUrl: 'https://example.com/card2.png',
          releaseYear: 2024,
        },
      })

      const listing = await prisma.cardListing.create({
        data: {
          userId: testUser.id,
          cardId: card.id,
          title: 'Test Listing',
          description: 'Test',
          condition: 'MINT',
          price: 50,
          images: [],
        },
      })

      const transaction = await prisma.transaction.create({
        data: {
          buyerId: otherUser.id,
          sellerId: testUser.id,
          listingId: listing.id,
          amount: 50,
          paymentMethod: 'stripe',
          status: 'COMPLETED',
        },
      })

      // Create another transaction for second review
      const transaction2 = await prisma.transaction.create({
        data: {
          buyerId: otherUser.id,
          sellerId: testUser.id,
          listingId: listing.id,
          amount: 50,
          paymentMethod: 'stripe',
          status: 'COMPLETED',
        },
      })

      // Create reviews (each review needs unique reviewerId + transactionId)
      await prisma.review.create({
        data: {
          reviewerId: otherUser.id,
          reviewedUserId: testUser.id,
          transactionId: transaction.id,
          rating: 5,
          comment: 'Great seller!',
        },
      })

      await prisma.review.create({
        data: {
          reviewerId: otherUser.id,
          reviewedUserId: testUser.id,
          transactionId: transaction2.id,
          rating: 4,
          comment: 'Good experience',
        },
      })
    })

    it('should get user reviews', async () => {
      const response = await request(app).get(`/api/users/${testUser.id}/reviews`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('reviews')
      expect(response.body.reviews).toHaveLength(2)
      expect(response.body).toHaveProperty('stats')
      expect(response.body.stats.total).toBe(2)
      expect(response.body.stats.averageRating).toBe(4.5)
    })

    it('should return 404 for non-existent user', async () => {
      const response = await request(app).get('/api/users/non-existent-id/reviews')

      expect(response.status).toBe(404)
    })
  })

  describe('POST /api/users/:id/profile-picture', () => {
    it('should upload profile picture', async () => {
      // Create a mock image buffer
      const imageBuffer = Buffer.from('fake-image-data')

      const response = await request(app)
        .post(`/api/users/${testUser.id}/profile-picture`)
        .set('Authorization', `Bearer ${testToken}`)
        .attach('image', imageBuffer, 'profile.jpg')

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'Profile picture uploaded successfully')
      expect(response.body).toHaveProperty('imageUrl')
      expect(response.body.imageUrl).toContain('profile-pictures')
      expect(response.body.user.profilePicture).toBe(response.body.imageUrl)
    })

    it('should reject upload without authentication', async () => {
      const imageBuffer = Buffer.from('fake-image-data')

      const response = await request(app)
        .post(`/api/users/${testUser.id}/profile-picture`)
        .attach('image', imageBuffer, 'profile.jpg')

      expect(response.status).toBe(401)
    })

    it('should reject upload for other user profile', async () => {
      const imageBuffer = Buffer.from('fake-image-data')

      const response = await request(app)
        .post(`/api/users/${testUser.id}/profile-picture`)
        .set('Authorization', `Bearer ${otherToken}`)
        .attach('image', imageBuffer, 'profile.jpg')

      expect(response.status).toBe(403)
    })

    it('should reject upload without file', async () => {
      const response = await request(app)
        .post(`/api/users/${testUser.id}/profile-picture`)
        .set('Authorization', `Bearer ${testToken}`)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'No file uploaded')
    })
  })
})
