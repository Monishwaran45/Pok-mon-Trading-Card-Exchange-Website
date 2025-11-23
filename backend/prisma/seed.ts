import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create test users
  console.log('Creating test users...')
  const hashedPassword = await bcrypt.hash('password123', 10)

  const user1 = await prisma.user.upsert({
    where: { email: 'ash@pokemon.com' },
    update: {},
    create: {
      email: 'ash@pokemon.com',
      username: 'ash_ketchum',
      passwordHash: hashedPassword,
      bio: 'Gotta catch em all!',
      isVerified: true,
      rating: 4.8,
      totalTrades: 15,
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'misty@pokemon.com' },
    update: {},
    create: {
      email: 'misty@pokemon.com',
      username: 'misty_waterflower',
      passwordHash: hashedPassword,
      bio: 'Water-type specialist',
      isVerified: true,
      rating: 4.9,
      totalTrades: 23,
    },
  })

  const user3 = await prisma.user.upsert({
    where: { email: 'brock@pokemon.com' },
    update: {},
    create: {
      email: 'brock@pokemon.com',
      username: 'brock_harrison',
      passwordHash: hashedPassword,
      bio: 'Rock-type gym leader',
      isVerified: false,
      rating: 4.5,
      totalTrades: 8,
    },
  })

  console.log(`Created users: ${user1.username}, ${user2.username}, ${user3.username}`)

  // Create Pokémon cards reference data
  console.log('Creating Pokémon cards...')

  const cards = [
    {
      name: 'Charizard',
      set: 'Base Set',
      cardNumber: '4',
      rarity: 'Holo Rare',
      type: ['Fire', 'Flying'],
      imageUrl: 'https://images.pokemontcg.io/base1/4_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Blastoise',
      set: 'Base Set',
      cardNumber: '2',
      rarity: 'Holo Rare',
      type: ['Water'],
      imageUrl: 'https://images.pokemontcg.io/base1/2_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Venusaur',
      set: 'Base Set',
      cardNumber: '15',
      rarity: 'Holo Rare',
      type: ['Grass', 'Poison'],
      imageUrl: 'https://images.pokemontcg.io/base1/15_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Pikachu',
      set: 'Base Set',
      cardNumber: '58',
      rarity: 'Common',
      type: ['Electric'],
      imageUrl: 'https://images.pokemontcg.io/base1/58_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Mewtwo',
      set: 'Base Set',
      cardNumber: '10',
      rarity: 'Holo Rare',
      type: ['Psychic'],
      imageUrl: 'https://images.pokemontcg.io/base1/10_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Gyarados',
      set: 'Base Set',
      cardNumber: '6',
      rarity: 'Holo Rare',
      type: ['Water'],
      imageUrl: 'https://images.pokemontcg.io/base1/6_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Alakazam',
      set: 'Base Set',
      cardNumber: '1',
      rarity: 'Holo Rare',
      type: ['Psychic'],
      imageUrl: 'https://images.pokemontcg.io/base1/1_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Machamp',
      set: 'Base Set',
      cardNumber: '8',
      rarity: 'Holo Rare',
      type: ['Fighting'],
      imageUrl: 'https://images.pokemontcg.io/base1/8_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Raichu',
      set: 'Base Set',
      cardNumber: '14',
      rarity: 'Holo Rare',
      type: ['Electric'],
      imageUrl: 'https://images.pokemontcg.io/base1/14_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Dragonite',
      set: 'Fossil',
      cardNumber: '4',
      rarity: 'Holo Rare',
      type: ['Colorless'],
      imageUrl: 'https://images.pokemontcg.io/fossil/4_hires.png',
      releaseYear: 1999,
    },
    {
      name: 'Lugia',
      set: 'Neo Genesis',
      cardNumber: '9',
      rarity: 'Holo Rare',
      type: ['Colorless'],
      imageUrl: 'https://images.pokemontcg.io/neo1/9_hires.png',
      releaseYear: 2000,
    },
    {
      name: 'Ho-Oh',
      set: 'Neo Genesis',
      cardNumber: '7',
      rarity: 'Holo Rare',
      type: ['Fire'],
      imageUrl: 'https://images.pokemontcg.io/neo1/7_hires.png',
      releaseYear: 2000,
    },
    {
      name: 'Umbreon',
      set: 'Neo Discovery',
      cardNumber: '13',
      rarity: 'Holo Rare',
      type: ['Darkness'],
      imageUrl: 'https://images.pokemontcg.io/neo2/13_hires.png',
      releaseYear: 2000,
    },
    {
      name: 'Espeon',
      set: 'Neo Discovery',
      cardNumber: '1',
      rarity: 'Holo Rare',
      type: ['Psychic'],
      imageUrl: 'https://images.pokemontcg.io/neo2/1_hires.png',
      releaseYear: 2000,
    },
    {
      name: 'Tyranitar',
      set: 'Neo Discovery',
      cardNumber: '12',
      rarity: 'Holo Rare',
      type: ['Darkness'],
      imageUrl: 'https://images.pokemontcg.io/neo2/12_hires.png',
      releaseYear: 2000,
    },
  ]

  const createdCards: any[] = []
  for (const cardData of cards) {
    const card = await prisma.card.upsert({
      where: {
        set_cardNumber: {
          set: cardData.set,
          cardNumber: cardData.cardNumber,
        },
      },
      update: {},
      create: cardData,
    })
    createdCards.push(card)
  }

  console.log(`Created ${createdCards.length} Pokémon cards`)

  // Create sample listings
  console.log('Creating sample listings...')

  const listing1 = await prisma.cardListing.create({
    data: {
      userId: user1.id,
      cardId: createdCards[0].id, // Charizard
      title: 'Mint Condition Base Set Charizard',
      description: 'Perfect condition, never played. Stored in protective sleeve.',
      condition: 'MINT',
      price: 500.0,
      images: ['https://images.pokemontcg.io/base1/4_hires.png'],
      status: 'ACTIVE',
    },
  })

  const listing2 = await prisma.cardListing.create({
    data: {
      userId: user2.id,
      cardId: createdCards[1].id, // Blastoise
      title: 'Base Set Blastoise - Near Mint',
      description: 'Excellent condition with minor edge wear.',
      condition: 'NEAR_MINT',
      price: 150.0,
      images: ['https://images.pokemontcg.io/base1/2_hires.png'],
      status: 'ACTIVE',
    },
  })

  const listing3 = await prisma.cardListing.create({
    data: {
      userId: user3.id,
      cardId: createdCards[3].id, // Pikachu
      title: 'Base Set Pikachu - Trade Only',
      description: 'Looking to trade for other Base Set cards.',
      condition: 'GOOD',
      isTradeOnly: true,
      images: ['https://images.pokemontcg.io/base1/58_hires.png'],
      status: 'ACTIVE',
    },
  })

  console.log(`Created ${3} sample listings`)

  // Create wishlist items
  console.log('Creating wishlist items...')

  await prisma.wishlistItem.upsert({
    where: {
      userId_cardId: {
        userId: user1.id,
        cardId: createdCards[4].id,
      },
    },
    update: {},
    create: {
      userId: user1.id,
      cardId: createdCards[4].id, // Mewtwo
    },
  })

  await prisma.wishlistItem.upsert({
    where: {
      userId_cardId: {
        userId: user2.id,
        cardId: createdCards[0].id,
      },
    },
    update: {},
    create: {
      userId: user2.id,
      cardId: createdCards[0].id, // Charizard
    },
  })

  console.log('Created wishlist items')

  // Create a sample trade offer
  console.log('Creating sample trade offer...')

  // Delete existing trade offers for this listing to avoid duplicates
  await prisma.tradeOffer.deleteMany({
    where: {
      listingId: listing1.id,
      offererId: user2.id,
    },
  })

  await prisma.tradeOffer.create({
    data: {
      listingId: listing1.id,
      offererId: user2.id,
      listingOwnerId: user1.id,
      offeredAmount: 450.0,
      message: 'Would you accept $450 for this Charizard?',
      status: 'PENDING',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    },
  })

  console.log('Created sample trade offer')

  // Create sample transactions for reviews
  console.log('Creating sample transactions...')

  const transaction1 = await prisma.transaction.create({
    data: {
      buyerId: user2.id,
      sellerId: user1.id,
      listingId: listing1.id,
      amount: 500.0,
      status: 'COMPLETED',
      paymentMethod: 'credit_card',
      completedAt: new Date(),
    },
  })

  const transaction2 = await prisma.transaction.create({
    data: {
      buyerId: user3.id,
      sellerId: user1.id,
      listingId: listing1.id,
      amount: 500.0,
      status: 'COMPLETED',
      paymentMethod: 'credit_card',
      completedAt: new Date(),
    },
  })

  const transaction3 = await prisma.transaction.create({
    data: {
      buyerId: user1.id,
      sellerId: user2.id,
      listingId: listing2.id,
      amount: 150.0,
      status: 'COMPLETED',
      paymentMethod: 'credit_card',
      completedAt: new Date(),
    },
  })

  const transaction4 = await prisma.transaction.create({
    data: {
      buyerId: user3.id,
      sellerId: user2.id,
      listingId: listing2.id,
      amount: 150.0,
      status: 'COMPLETED',
      paymentMethod: 'credit_card',
      completedAt: new Date(),
    },
  })

  const transaction5 = await prisma.transaction.create({
    data: {
      buyerId: user1.id,
      sellerId: user3.id,
      listingId: listing3.id,
      amount: 0,
      status: 'COMPLETED',
      paymentMethod: 'trade',
      completedAt: new Date(),
    },
  })

  console.log('Created sample transactions')

  // Create sample reviews for rating analytics
  console.log('Creating sample reviews...')

  await prisma.review.create({
    data: {
      reviewerId: user2.id,
      reviewedUserId: user1.id,
      transactionId: transaction1.id,
      rating: 5,
      comment: 'Excellent trader! Card arrived in perfect condition and was packaged very well.',
    },
  })

  await prisma.review.create({
    data: {
      reviewerId: user3.id,
      reviewedUserId: user1.id,
      transactionId: transaction2.id,
      rating: 4,
      comment: 'Great communication and fast shipping. Would trade again!',
    },
  })

  await prisma.review.create({
    data: {
      reviewerId: user1.id,
      reviewedUserId: user2.id,
      transactionId: transaction3.id,
      rating: 5,
      comment: 'Amazing seller! The Blastoise was exactly as described. Highly recommended!',
    },
  })

  await prisma.review.create({
    data: {
      reviewerId: user3.id,
      reviewedUserId: user2.id,
      transactionId: transaction4.id,
      rating: 5,
      comment: 'Very professional and trustworthy. Cards were mint condition!',
    },
  })

  await prisma.review.create({
    data: {
      reviewerId: user1.id,
      reviewedUserId: user3.id,
      transactionId: transaction5.id,
      rating: 3,
      comment: 'Card was good but shipping took longer than expected.',
    },
  })

  // Update user ratings based on reviews
  await prisma.user.update({
    where: { id: user1.id },
    data: { rating: 4.5 },
  })

  await prisma.user.update({
    where: { id: user2.id },
    data: { rating: 5.0 },
  })

  await prisma.user.update({
    where: { id: user3.id },
    data: { rating: 3.0 },
  })

  console.log('Created sample reviews')

  console.log('✅ Database seed completed successfully!')
}

main()
  .catch(e => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
