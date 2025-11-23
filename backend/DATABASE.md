# Database Documentation

This document describes the database schema and how to work with it.

## Overview

The Pokémon Trading Card Exchange uses PostgreSQL as the primary database with Prisma ORM for type-safe database access.

## Schema

The database consists of the following main entities:

### Core Entities

1. **User** - User accounts with authentication and profile information
2. **Card** - Reference data for Pokémon cards (name, set, rarity, etc.)
3. **CardListing** - User-created listings for cards they want to sell or trade
4. **TradeOffer** - Offers made by users on card listings
5. **Transaction** - Completed purchases or trades
6. **Review** - User ratings and reviews after transactions
7. **Message** - Direct messages between users
8. **WishlistItem** - Cards users want to acquire
9. **BlockedUser** - User blocking relationships
10. **Report** - Content moderation reports
11. **Notification** - System notifications for users

### Relationships

- Users can have multiple listings, offers, transactions, reviews, messages, and wishlist items
- Card listings belong to a user and reference a card
- Trade offers connect an offerer to a listing
- Transactions link buyers and sellers through a listing
- Reviews are tied to transactions and rate users
- Messages can be linked to transactions for context

## Prisma Commands

### Generate Client

Generate the Prisma Client after schema changes:

```bash
npm run prisma:generate --workspace=backend
```

### Create Migration

Create a new migration after schema changes:

```bash
npm run prisma:migrate --workspace=backend
```

This will:
1. Create a new migration file in `prisma/migrations/`
2. Apply the migration to the database
3. Regenerate the Prisma Client

### Seed Database

Populate the database with sample data:

```bash
npm run prisma:seed --workspace=backend
```

The seed script creates:
- 3 test users (ash_ketchum, misty_waterflower, brock_harrison)
- 15 Pokémon cards from various sets
- 3 sample card listings
- Wishlist items
- A sample trade offer

### Prisma Studio

Open Prisma Studio to view and edit data:

```bash
npx prisma studio --schema=backend/prisma/schema.prisma
```

This opens a web interface at http://localhost:5555

### Reset Database

⚠️ **Warning**: This will delete all data!

```bash
cd backend
npx prisma migrate reset
```

This will:
1. Drop the database
2. Create a new database
3. Run all migrations
4. Run the seed script

## Working with Prisma

### Import Prisma Client

```typescript
import { prisma } from '@/lib/prisma'
```

### Query Examples

**Find a user:**
```typescript
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' },
})
```

**Create a card listing:**
```typescript
const listing = await prisma.cardListing.create({
  data: {
    userId: user.id,
    cardId: card.id,
    title: 'Mint Charizard',
    description: 'Perfect condition',
    condition: 'MINT',
    price: 500.0,
    images: ['url1', 'url2'],
  },
})
```

**Query with relations:**
```typescript
const listing = await prisma.cardListing.findUnique({
  where: { id: listingId },
  include: {
    user: true,
    card: true,
    tradeOffers: true,
  },
})
```

**Filter and paginate:**
```typescript
const listings = await prisma.cardListing.findMany({
  where: {
    status: 'ACTIVE',
    price: {
      gte: 10,
      lte: 100,
    },
  },
  include: {
    card: true,
    user: {
      select: {
        username: true,
        rating: true,
        isVerified: true,
      },
    },
  },
  orderBy: {
    createdAt: 'desc',
  },
  take: 20,
  skip: 0,
})
```

**Transactions:**
```typescript
const result = await prisma.$transaction(async tx => {
  // Update listing status
  await tx.cardListing.update({
    where: { id: listingId },
    data: { status: 'SOLD' },
  })

  // Create transaction record
  const transaction = await tx.transaction.create({
    data: {
      buyerId: buyer.id,
      sellerId: seller.id,
      listingId: listingId,
      amount: 100.0,
      paymentMethod: 'stripe',
      status: 'COMPLETED',
    },
  })

  return transaction
})
```

## Enums

The schema defines several enums for type safety:

- **CardCondition**: MINT, NEAR_MINT, EXCELLENT, GOOD, PLAYED, POOR
- **CardListingStatus**: ACTIVE, SOLD, TRADED, REMOVED
- **TradeOfferStatus**: PENDING, ACCEPTED, DECLINED, EXPIRED
- **TransactionStatus**: PENDING, COMPLETED, DISPUTED, REFUNDED
- **ReportStatus**: PENDING, REVIEWED, RESOLVED, DISMISSED
- **NotificationType**: TRADE_OFFER, TRADE_ACCEPTED, MESSAGE, WISHLIST_MATCH, etc.

## Indexes

The schema includes indexes on frequently queried fields:

- User: email, username
- Card: name, set, rarity
- CardListing: userId, cardId, status, createdAt
- TradeOffer: listingId, offererId, status, expiresAt
- Transaction: buyerId, sellerId, listingId, status
- Review: reviewedUserId, rating
- Message: conversationId, senderId, recipientId, createdAt

## Best Practices

1. **Always use transactions** for operations that modify multiple tables
2. **Use select** to limit returned fields when you don't need all data
3. **Add indexes** for fields used in WHERE clauses frequently
4. **Use enums** instead of strings for status fields
5. **Validate data** before database operations
6. **Handle errors** gracefully with try-catch blocks
7. **Use relations** instead of manual joins when possible
8. **Paginate** large result sets with take/skip
9. **Use connection pooling** in production (configured in DATABASE_URL)
10. **Run migrations** in a controlled manner in production

## Testing

The test setup automatically cleans up test data after each test. See `backend/src/test/setup.ts` for the cleanup logic.

Example test:

```typescript
import { describe, it, expect } from 'vitest'
import { prisma } from '../test/setup'

describe('User Operations', () => {
  it('should create a user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashed',
      },
    })

    expect(user.email).toBe('test@example.com')
  })
})
```

## Troubleshooting

### Migration Issues

If migrations fail:

```bash
# Check migration status
cd backend
npx prisma migrate status

# Resolve migration issues
npx prisma migrate resolve --applied "migration_name"
```

### Connection Issues

If you can't connect to the database:

1. Check Docker is running: `docker-compose ps`
2. Check DATABASE_URL in `.env`
3. Verify PostgreSQL is accessible: `docker-compose logs postgres`
4. Restart services: `docker-compose restart`

### Schema Drift

If your database schema doesn't match Prisma schema:

```bash
# Pull current database schema
cd backend
npx prisma db pull

# Or reset to match Prisma schema
npx prisma migrate reset
```

## Resources

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
