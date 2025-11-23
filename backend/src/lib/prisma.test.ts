import { describe, it, expect, beforeAll } from 'vitest'
import { prisma } from '../test/setup'

describe('Prisma Database Connection', () => {
  beforeAll(async () => {
    // Ensure database is connected
    await prisma.$connect()
  })

  it('should connect to the database', async () => {
    const result = await prisma.$queryRaw`SELECT 1 as value`
    expect(result).toBeDefined()
  })

  it('should create and retrieve a user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashedpassword',
      },
    })

    expect(user).toBeDefined()
    expect(user.email).toBe('test@example.com')
    expect(user.username).toBe('testuser')

    const foundUser = await prisma.user.findUnique({
      where: { email: 'test@example.com' },
    })

    expect(foundUser).toBeDefined()
    expect(foundUser?.id).toBe(user.id)
  })

  it('should create and retrieve a card', async () => {
    const card = await prisma.card.create({
      data: {
        name: 'Test Pikachu',
        set: 'Test Set',
        cardNumber: '001',
        rarity: 'Common',
        type: ['Electric'],
        imageUrl: 'https://example.com/pikachu.png',
        releaseYear: 2024,
      },
    })

    expect(card).toBeDefined()
    expect(card.name).toBe('Test Pikachu')

    const foundCard = await prisma.card.findUnique({
      where: {
        set_cardNumber: {
          set: 'Test Set',
          cardNumber: '001',
        },
      },
    })

    expect(foundCard).toBeDefined()
    expect(foundCard?.id).toBe(card.id)
  })

  it('should create a card listing with relations', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'seller@example.com',
        username: 'seller',
        passwordHash: 'hashedpassword',
      },
    })

    const card = await prisma.card.create({
      data: {
        name: 'Test Charizard',
        set: 'Test Set',
        cardNumber: '002',
        rarity: 'Rare',
        type: ['Fire'],
        imageUrl: 'https://example.com/charizard.png',
        releaseYear: 2024,
      },
    })

    const listing = await prisma.cardListing.create({
      data: {
        userId: user.id,
        cardId: card.id,
        title: 'Test Listing',
        description: 'Test description',
        condition: 'MINT',
        price: 100.0,
        images: ['https://example.com/image.png'],
      },
      include: {
        user: true,
        card: true,
      },
    })

    expect(listing).toBeDefined()
    expect(listing.user.username).toBe('seller')
    expect(listing.card.name).toBe('Test Charizard')
    expect(listing.price).toBe(100.0)
  })
})
