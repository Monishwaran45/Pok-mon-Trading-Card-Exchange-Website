import { beforeAll, afterAll, afterEach } from 'vitest'
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'

// Load test environment variables
dotenv.config({ path: '.env.test' })

export const prisma = new PrismaClient()

let isDatabaseAvailable = false

beforeAll(async () => {
  // Connect to test database if available
  // Some tests (like utility tests) don't need database
  try {
    await prisma.$connect()
    isDatabaseAvailable = true
  } catch (error) {
    console.warn('Database not available for tests, skipping connection')
    isDatabaseAvailable = false
  }
})

afterEach(async () => {
  // Only clean up if database is available
  if (!isDatabaseAvailable) {
    return
  }
  
  // Clean up test data after each test
  // Delete in reverse order of dependencies
  try {
    // Use $executeRaw to disable foreign key checks temporarily
    await prisma.$executeRaw`SET session_replication_role = 'replica';`
    
    await prisma.notification.deleteMany()
    await prisma.report.deleteMany()
    await prisma.blockedUser.deleteMany()
    await prisma.wishlistItem.deleteMany()
    await prisma.message.deleteMany()
    await prisma.review.deleteMany()
    await prisma.transaction.deleteMany()
    await prisma.tradeOffer.deleteMany()
    await prisma.cardListing.deleteMany()
    await prisma.card.deleteMany()
    await prisma.user.deleteMany()
    
    await prisma.$executeRaw`SET session_replication_role = 'origin';`
  } catch (error) {
    console.error('Error cleaning up test data:', error)
    // Re-enable foreign keys even if cleanup fails
    try {
      await prisma.$executeRaw`SET session_replication_role = 'origin';`
    } catch (e) {
      // Ignore
    }
  }
})

afterAll(async () => {
  // Close database connections if available
  if (isDatabaseAvailable) {
    await prisma.$disconnect()
  }
})
