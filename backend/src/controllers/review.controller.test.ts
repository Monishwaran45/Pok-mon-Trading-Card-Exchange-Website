import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import request from 'supertest'
import app from '../index'
import { prisma } from '../lib/prisma'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import type { User, Transaction } from '@prisma/client'

describe('Review Controller', () => {
  let buyer: User
  let seller: User
  let completedTransaction: Transaction
  let buyerAuthToken: string

  const TEST_PASSWORD = 'TestPass123'
  const JWT_SECRET = process.env.JWT_SECRET || 'test-secret'

  beforeEach(async () => {
    const hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10)

    buyer = await prisma.user.create({
      data: {
        email: 'buyer@test.com',
        username: 'testbuyer',
        passwordHash: hashedPassword,
      },
    })

    seller = await prisma.user.create({
      data: {
        email: 'seller@test.com',
        username: 'testseller',
        passwordHash: hashedPassword,
      },
    })

    buyerAuthToken = jwt.sign(
      { userId: buyer.id, email: buyer.email, username: buyer.username },
      JWT_SECRET,
      { expiresIn: '1h' }
    )

    const card = await prisma.card.create({
      data: {
        name: 'Pikachu',
        set: 'Base Set',
        cardNumber: '25',
        rarity: 'Common',
        type: ['Electric'],
        imageUrl: 'https://example.com/pikachu.jpg',
        releaseYear: 1999,
      },
    })

    const listing = await prisma.cardListing.create({
      data: {
        userId: seller.id,
        cardId: card.id,
        title: 'Pikachu Card',
        description: 'Mint condition Pikachu from Base Set',
        condition: 'MINT',
        price: 10.0,
        status: 'SOLD',
      },
    })

    completedTransaction = await prisma.transaction.create({
      data: {
        buyerId: buyer.id,
        sellerId: seller.id,
        listingId: listing.id,
        amount: 10.0,
        status: 'COMPLETED',
        paymentMethod: 'credit_card',
        completedAt: new Date(),
      },
    })
  })

  afterEach(async () => {
    await prisma.review.deleteMany()
    await prisma.transaction.deleteMany()
    await prisma.cardListing.deleteMany()
    await prisma.card.deleteMany()
    await prisma.user.deleteMany()
  })

  describe('POST /api/users/:id/reviews', () => {
    it('should create a review for a completed transaction', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 5,
        comment: 'Great seller! Fast shipping and excellent communication.',
      }

      const response = await request(app)
        .post(`/api/users/${seller.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('message', 'Review created successfully')
      expect(response.body.review).toHaveProperty('rating', 5)
      expect(response.body.review).toHaveProperty('comment', reviewData.comment)
    })

    it('should reject review without authentication', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 5,
        comment: 'Great seller!',
      }

      const response = await request(app).post(`/api/users/${seller.id}/reviews`).send(reviewData)

      expect(response.status).toBe(401)
    })

    it('should reject review with invalid rating', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 6,
        comment: 'Great seller!',
      }

      const response = await request(app)
        .post(`/api/users/${seller.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      expect(response.status).toBe(400)
    })

    it('should reject review with inappropriate content', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 5,
        comment: 'This is a scam and fraud!',
      }

      const response = await request(app)
        .post(`/api/users/${seller.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Invalid content')
    })

    it('should reject self-review', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 5,
        comment: 'I am great!',
      }

      const response = await request(app)
        .post(`/api/users/${buyer.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('message', 'You cannot review yourself')
    })

    it('should reject duplicate review', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 5,
        comment: 'Great seller!',
      }

      await request(app)
        .post(`/api/users/${seller.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      const response = await request(app)
        .post(`/api/users/${seller.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      expect(response.status).toBe(409)
      expect(response.body).toHaveProperty('message', 'You have already reviewed this transaction')
    })

    it('should update user rating after review', async () => {
      const reviewData = {
        transactionId: completedTransaction.id,
        rating: 4,
        comment: 'Good seller!',
      }

      await request(app)
        .post(`/api/users/${seller.id}/reviews`)
        .set('Cookie', [`accessToken=${buyerAuthToken}`])
        .send(reviewData)

      const updatedSeller = await prisma.user.findUnique({
        where: { id: seller.id },
      })

      expect(updatedSeller?.rating).toBe(4)
    })
  })

  describe('GET /api/users/:id/reviews', () => {
    it('should get user reviews', async () => {
      await prisma.review.create({
        data: {
          reviewerId: buyer.id,
          reviewedUserId: seller.id,
          transactionId: completedTransaction.id,
          rating: 5,
          comment: 'Excellent seller!',
        },
      })

      const response = await request(app).get(`/api/users/${seller.id}/reviews`)

      expect(response.status).toBe(200)
      expect(response.body.reviews).toHaveLength(1)
      expect(response.body.stats.averageRating).toBe(5)
    })
  })
})
