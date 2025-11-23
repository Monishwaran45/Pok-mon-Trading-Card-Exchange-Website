import { Prisma } from '@prisma/client'

// User types
export type User = Prisma.UserGetPayload<{}>
export type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    listings: true
    reviewsReceived: true
  }
}>

// Card types
export type Card = Prisma.CardGetPayload<{}>
export type CardWithListings = Prisma.CardGetPayload<{
  include: {
    listings: true
  }
}>

// CardListing types
export type CardListing = Prisma.CardListingGetPayload<{}>
export type CardListingWithRelations = Prisma.CardListingGetPayload<{
  include: {
    user: true
    card: true
  }
}>

// TradeOffer types
export type TradeOffer = Prisma.TradeOfferGetPayload<{}>
export type TradeOfferWithRelations = Prisma.TradeOfferGetPayload<{
  include: {
    listing: {
      include: {
        card: true
      }
    }
    offerer: true
    listingOwner: true
  }
}>

// Transaction types
export type Transaction = Prisma.TransactionGetPayload<{}>
export type TransactionWithRelations = Prisma.TransactionGetPayload<{
  include: {
    buyer: true
    seller: true
    listing: {
      include: {
        card: true
      }
    }
  }
}>

// Review types
export type Review = Prisma.ReviewGetPayload<{}>
export type ReviewWithRelations = Prisma.ReviewGetPayload<{
  include: {
    reviewer: true
    reviewedUser: true
  }
}>

// Message types
export type Message = Prisma.MessageGetPayload<{}>
export type MessageWithRelations = Prisma.MessageGetPayload<{
  include: {
    sender: true
  }
}>

// WishlistItem types
export type WishlistItem = Prisma.WishlistItemGetPayload<{}>
export type WishlistItemWithRelations = Prisma.WishlistItemGetPayload<{
  include: {
    card: true
  }
}>

// Notification types
export type Notification = Prisma.NotificationGetPayload<{}>

// Report types
export type Report = Prisma.ReportGetPayload<{}>
export type ReportWithRelations = Prisma.ReportGetPayload<{
  include: {
    reporter: true
    reportedUser: true
  }
}>

// Enum exports for convenience
export {
  CardCondition,
  CardListingStatus,
  TradeOfferStatus,
  TransactionStatus,
  ReportStatus,
  NotificationType,
} from '@prisma/client'

// JWT Payload type
export interface JWTPayload {
  userId: string
  email: string
  username: string
  isVerified?: boolean
  isAdmin?: boolean
  suspendedUntil?: Date | null
}
