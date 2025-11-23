import { prisma } from '../lib/prisma'

/**
 * Fraud detection patterns to monitor
 */
interface FraudPattern {
  userId: string
  pattern: string
  severity: 'low' | 'medium' | 'high'
  details: string
}

/**
 * Check for suspicious transaction patterns
 */
async function detectSuspiciousTransactions(): Promise<FraudPattern[]> {
  const patterns: FraudPattern[] = []
  const now = new Date()
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  // Pattern 1: Multiple failed transactions in a short period
  const usersWithFailedTransactions = await prisma.transaction.groupBy({
    by: ['buyerId'],
    where: {
      status: 'REFUNDED',
      createdAt: {
        gte: oneDayAgo,
      },
    },
    _count: {
      id: true,
    },
    having: {
      id: {
        _count: {
          gte: 3,
        },
      },
    },
  })

  for (const user of usersWithFailedTransactions) {
    patterns.push({
      userId: user.buyerId,
      pattern: 'multiple_failed_transactions',
      severity: 'high',
      details: `User has ${user._count.id} failed transactions in the last 24 hours`,
    })
  }

  // Pattern 2: Rapid listing creation (potential spam)
  const usersWithManyListings = await prisma.cardListing.groupBy({
    by: ['userId'],
    where: {
      createdAt: {
        gte: oneDayAgo,
      },
    },
    _count: {
      id: true,
    },
    having: {
      id: {
        _count: {
          gte: 20,
        },
      },
    },
  })

  for (const user of usersWithManyListings) {
    patterns.push({
      userId: user.userId,
      pattern: 'rapid_listing_creation',
      severity: 'medium',
      details: `User has created ${user._count.id} listings in the last 24 hours`,
    })
  }

  // Pattern 3: Multiple disputes initiated
  const usersWithDisputes = await prisma.transaction.groupBy({
    by: ['buyerId'],
    where: {
      status: 'DISPUTED',
      createdAt: {
        gte: oneWeekAgo,
      },
    },
    _count: {
      id: true,
    },
    having: {
      id: {
        _count: {
          gte: 2,
        },
      },
    },
  })

  for (const user of usersWithDisputes) {
    patterns.push({
      userId: user.buyerId,
      pattern: 'multiple_disputes',
      severity: 'high',
      details: `User has initiated ${user._count.id} disputes in the last week`,
    })
  }

  // Pattern 4: Unusual pricing (extremely low or high prices)
  const suspiciousListings = await prisma.cardListing.findMany({
    where: {
      createdAt: {
        gte: oneDayAgo,
      },
      OR: [
        {
          price: {
            lt: 0.01,
          },
        },
        {
          price: {
            gt: 10000,
          },
        },
      ],
    },
    select: {
      userId: true,
      price: true,
    },
  })

  const userPriceMap = new Map<string, number[]>()
  for (const listing of suspiciousListings) {
    if (!userPriceMap.has(listing.userId)) {
      userPriceMap.set(listing.userId, [])
    }
    userPriceMap.get(listing.userId)!.push(listing.price || 0)
  }

  for (const [userId, prices] of userPriceMap.entries()) {
    if (prices.length >= 2) {
      patterns.push({
        userId,
        pattern: 'unusual_pricing',
        severity: 'medium',
        details: `User has ${prices.length} listings with unusual prices in the last 24 hours`,
      })
    }
  }

  return patterns
}

/**
 * Create alerts for administrators
 */
async function createAdminAlerts(patterns: FraudPattern[]): Promise<void> {
  // Get all admin users
  const admins = await prisma.user.findMany({
    where: {
      isAdmin: true,
    },
    select: {
      id: true,
    },
  })

  // Create notifications for each admin
  for (const pattern of patterns) {
    const user = await prisma.user.findUnique({
      where: { id: pattern.userId },
      select: {
        username: true,
        email: true,
      },
    })

    if (!user) continue

    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          type: 'SYSTEM',
          title: `Fraud Alert: ${pattern.pattern}`,
          message: `User ${user.username} (${user.email}) - ${pattern.details}. Severity: ${pattern.severity}`,
          link: `/admin/users/${pattern.userId}`,
        },
      })
    }
  }
}

/**
 * Hold suspicious transactions
 */
async function holdSuspiciousTransactions(patterns: FraudPattern[]): Promise<void> {
  const highSeverityUsers = patterns
    .filter((p) => p.severity === 'high')
    .map((p) => p.userId)

  if (highSeverityUsers.length === 0) return

  // Find pending transactions for high-risk users
  const suspiciousTransactions = await prisma.transaction.findMany({
    where: {
      OR: [
        {
          buyerId: {
            in: highSeverityUsers,
          },
        },
        {
          sellerId: {
            in: highSeverityUsers,
          },
        },
      ],
      status: 'PENDING',
    },
  })

  // Update transactions to disputed status (held for review)
  for (const transaction of suspiciousTransactions) {
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'DISPUTED',
      },
    })

    // Notify both parties
    await prisma.notification.create({
      data: {
        userId: transaction.buyerId,
        type: 'SYSTEM',
        title: 'Transaction Under Review',
        message: 'Your transaction has been temporarily held for security review.',
      },
    })

    await prisma.notification.create({
      data: {
        userId: transaction.sellerId,
        type: 'SYSTEM',
        title: 'Transaction Under Review',
        message: 'Your transaction has been temporarily held for security review.',
      },
    })
  }
}

/**
 * Run fraud detection checks
 */
export async function runFraudDetection(): Promise<void> {
  try {
    console.log('Running fraud detection checks...')

    // Detect suspicious patterns
    const patterns = await detectSuspiciousTransactions()

    if (patterns.length === 0) {
      console.log('No suspicious patterns detected')
      return
    }

    console.log(`Detected ${patterns.length} suspicious patterns`)

    // Create alerts for admins
    await createAdminAlerts(patterns)

    // Hold suspicious transactions
    await holdSuspiciousTransactions(patterns)

    console.log('Fraud detection completed')
  } catch (error) {
    console.error('Fraud detection error:', error)
  }
}

/**
 * Start fraud detection background job
 * Runs every hour
 */
export function startFraudDetectionJob(): void {
  // Run immediately on startup
  runFraudDetection()

  // Run every hour
  setInterval(
    () => {
      runFraudDetection()
    },
    60 * 60 * 1000
  ) // 1 hour

  console.log('Fraud detection job started')
}
