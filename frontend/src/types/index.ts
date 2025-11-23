// Frontend types matching backend models

export enum CardCondition {
  MINT = 'MINT',
  NEAR_MINT = 'NEAR_MINT',
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  PLAYED = 'PLAYED',
  POOR = 'POOR',
}

export enum CardListingStatus {
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  TRADED = 'TRADED',
  REMOVED = 'REMOVED',
}

export interface Card {
  id: string
  name: string
  set: string
  cardNumber: string
  rarity: string
  type: string[]
  imageUrl: string
  releaseYear: number
}

export interface User {
  id: string
  email: string
  username: string
  profilePicture?: string
  bio?: string
  isVerified: boolean
  rating: number
  totalTrades: number
  createdAt: string
}

export interface CardListing {
  id: string
  userId: string
  cardId: string
  title: string
  description: string
  condition: CardCondition
  price?: number
  isTradeOnly: boolean
  images: string[]
  status: CardListingStatus
  createdAt: string
  updatedAt: string
  user?: User
  card?: Card
}

export interface CardListingWithRelations extends CardListing {
  user: User
  card: Card
}

export enum TradeOfferStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  EXPIRED = 'EXPIRED',
}

export interface TradeOffer {
  id: string
  listingId: string
  offererId: string
  listingOwnerId: string
  offeredCards: string[]
  offeredAmount?: number
  message: string
  status: TradeOfferStatus
  createdAt: string
  expiresAt: string
  listing?: CardListing
  offerer?: User
  listingOwner?: User
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  DISPUTED = 'DISPUTED',
  REFUNDED = 'REFUNDED',
}

export interface Transaction {
  id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  status: TransactionStatus
  paymentMethod: string
  createdAt: string
  completedAt?: string
  buyer?: User
  seller?: User
  listing?: CardListing
}

export interface Review {
  id: string
  reviewerId: string
  reviewedUserId: string
  transactionId: string
  rating: number
  comment: string
  createdAt: string
  reviewer?: User
  reviewedUser?: User
}
