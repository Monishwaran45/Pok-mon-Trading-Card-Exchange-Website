import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import * as fc from 'fast-check'
import app from '../index'
import { prisma } from '../test/setup'

describe('Auth Controller', () => {
  describe('POST /api/auth/register', () => {
    it('should register a user with valid data', async () => {
      const userData = {
        email: 'newuser@example.com',
        username: 'newuser123',
        password: 'Password123',
      }

      const response = await request(app).post('/api/auth/register').send(userData)

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('message', 'User registered successfully')
      expect(response.body).toHaveProperty('user')
      expect(response.body.user).toHaveProperty('email', userData.email)
      expect(response.body.user).toHaveProperty('username', userData.username)
      expect(response.body).toHaveProperty('accessToken')
      expect(response.body.user).not.toHaveProperty('passwordHash')
    })

    it('should reject registration with duplicate email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        username: 'user1',
        password: 'Password123',
      }

      // First registration
      await request(app).post('/api/auth/register').send(userData)

      // Second registration with same email
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...userData,
          username: 'user2',
        })

      expect(response.status).toBe(409)
      expect(response.body).toHaveProperty('error', 'Email already registered')
    })

    it('should reject registration with duplicate username', async () => {
      const userData = {
        email: 'user1@example.com',
        username: 'duplicateuser',
        password: 'Password123',
      }

      // First registration
      await request(app).post('/api/auth/register').send(userData)

      // Second registration with same username
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...userData,
          email: 'user2@example.com',
        })

      expect(response.status).toBe(409)
      expect(response.body).toHaveProperty('error', 'Username already taken')
    })

    it('should reject registration with invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        username: 'testuser',
        password: 'Password123',
      }

      const response = await request(app).post('/api/auth/register').send(userData)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Validation error')
    })

    it('should reject registration with weak password', async () => {
      const userData = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'weak',
      }

      const response = await request(app).post('/api/auth/register').send(userData)

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Validation error')
    })

    /**
     * Feature: pokemon-trading-card-exchange, Property 5: User registration creates account
     * Validates: Requirements 2.1
     *
     * Property: For any valid registration data, submitting the registration form
     * should result in a new user account being created with the provided information.
     */
    it('property: user registration creates account for all valid inputs', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate valid email
          fc
            .tuple(
              fc.stringMatching(/^[a-z0-9]{3,10}$/),
              fc.constantFrom('gmail.com', 'yahoo.com', 'example.com', 'test.com')
            )
            .map(([local, domain]) => `${local}@${domain}`),
          // Generate valid username
          fc.stringMatching(/^[a-zA-Z0-9_]{3,15}$/),
          // Generate valid password (min 8 chars, 1 upper, 1 lower, 1 number)
          fc
            .tuple(
              fc.stringMatching(/^[A-Z]{1,3}$/), // 1-3 uppercase letters
              fc.stringMatching(/^[a-z]{5,12}$/), // 5-12 lowercase letters (ensures min 8 total)
              fc.stringMatching(/^[0-9]{1,4}$/) // 1-4 numbers
            )
            .map(([upper, lower, num]) => `${upper}${lower}${num}`)
            .filter(pwd => pwd.length >= 8), // Ensure minimum 8 characters
          async (email, username, password) => {
            // Skip if email or username already exists
            const existingUser = await prisma.user.findFirst({
              where: {
                OR: [{ email }, { username }],
              },
            })

            if (existingUser) {
              return // Skip this test case
            }

            const response = await request(app).post('/api/auth/register').send({
              email,
              username,
              password,
            })

            // Should create account successfully
            expect(response.status).toBe(201)
            expect(response.body).toHaveProperty('user')
            expect(response.body.user).toBeDefined()
            expect(response.body.user.email).toBe(email)
            expect(response.body.user.username).toBe(username)
            expect(response.body).toHaveProperty('accessToken')

            // Verify user was created in database immediately
            const createdUser = await prisma.user.findUnique({
              where: { email },
              select: {
                id: true,
                email: true,
                username: true,
                passwordHash: true,
              },
            })

            expect(createdUser).toBeDefined()
            if (createdUser) {
              expect(createdUser.username).toBe(username)
              expect(createdUser.email).toBe(email)
              expect(createdUser.passwordHash).toBeDefined()
              expect(createdUser.passwordHash).not.toBe(password) // Password should be hashed
            }
          }
        ),
        { numRuns: 20 } // Run 20 iterations
      )
    })
  })

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user
      await request(app).post('/api/auth/register').send({
        email: 'logintest@example.com',
        username: 'logintest',
        password: 'Password123',
      })
    })

    it('should login with valid credentials', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'logintest@example.com',
        password: 'Password123',
      })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'Login successful')
      expect(response.body).toHaveProperty('user')
      expect(response.body).toHaveProperty('accessToken')
      expect(response.body.user).not.toHaveProperty('passwordHash')
    })

    it('should reject login with invalid email', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nonexistent@example.com',
        password: 'Password123',
      })

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error', 'Invalid email or password')
    })

    it('should reject login with invalid password', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'logintest@example.com',
        password: 'WrongPassword123',
      })

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error', 'Invalid email or password')
    })
  })

  describe('POST /api/auth/logout', () => {
    it('should logout successfully', async () => {
      const response = await request(app).post('/api/auth/logout')

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('message', 'Logout successful')
    })
  })

  describe('POST /api/auth/refresh', () => {
    it('should reject refresh without token', async () => {
      const response = await request(app).post('/api/auth/refresh')

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error', 'Refresh token required')
    })
  })
})
