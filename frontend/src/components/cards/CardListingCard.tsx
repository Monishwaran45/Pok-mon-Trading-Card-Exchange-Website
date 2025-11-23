import { useState } from 'react'
import { CardListingWithRelations, CardCondition } from '../../types'

interface CardListingCardProps {
  listing: CardListingWithRelations
  onViewDetails?: (listing: CardListingWithRelations) => void
  onAddToWishlist?: (cardId: string) => void
}

const conditionLabels: Record<CardCondition, string> = {
  [CardCondition.MINT]: 'Mint',
  [CardCondition.NEAR_MINT]: 'Near Mint',
  [CardCondition.EXCELLENT]: 'Excellent',
  [CardCondition.GOOD]: 'Good',
  [CardCondition.PLAYED]: 'Played',
  [CardCondition.POOR]: 'Poor',
}

export default function CardListingCard({
  listing,
  onViewDetails,
  onAddToWishlist,
}: CardListingCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  const cardImage = listing.images[0] || listing.card.imageUrl
  const priceDisplay = listing.isTradeOnly ? 'Trade Only' : `$${listing.price?.toFixed(2)}`

  const handleViewClick = () => {
    if (onViewDetails) {
      onViewDetails(listing)
    }
  }

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onAddToWishlist) {
      onAddToWishlist(listing.card.id)
    }
  }



  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleViewClick()
    }
  }

  return (
    <article
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer focus-within:ring-2 focus-within:ring-pokemon-blue"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleViewClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`${listing.card.name} card listing from ${listing.card.set}, ${priceDisplay}`}
    >
      {/* Card Image */}
      <div className="relative w-full h-64 bg-gray-100 overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center" aria-label="Loading image">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" role="status" aria-live="polite">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
        )}
        <img
          src={cardImage}
          alt={`${listing.card.name} from ${listing.card.set}`}
          className={`w-full h-full object-cover transition-transform duration-300 ${
            isHovered ? 'scale-110' : 'scale-100'
          } ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
        />
        {listing.user.isVerified && (
          <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1" role="status" aria-label="Verified seller">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            Verified
          </div>
        )}
      </div>

      {/* Card Details */}
      <div className="p-4">
        {/* Card Name */}
        <h3 className="text-lg font-semibold text-gray-800 mb-1 truncate" title={listing.card.name}>
          {listing.card.name}
        </h3>

        {/* Set and Rarity */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
          <span className="truncate">{listing.card.set}</span>
          <span className="text-gray-400">•</span>
          <span className="font-medium text-yellow-600">{listing.card.rarity}</span>
        </div>

        {/* Condition */}
        <div className="text-sm text-gray-600 mb-3">
          Condition: <span className="font-medium">{conditionLabels[listing.condition]}</span>
        </div>

        {/* Price */}
        <div className="text-xl font-bold text-blue-600 mb-3">{priceDisplay}</div>

        {/* Seller Info */}
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-200">
          <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-semibold text-gray-600" aria-hidden="true">
            {listing.user.username.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm text-gray-700 truncate">{listing.user.username}</span>
          {listing.user.rating > 0 && (
            <>
              <span className="text-gray-400" aria-hidden="true">•</span>
              <div className="flex items-center gap-1" aria-label={`Seller rating: ${listing.user.rating.toFixed(1)} out of 5 stars`}>
                <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
                <span className="text-sm font-medium text-gray-700">{listing.user.rating.toFixed(1)}</span>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons - Touch-optimized */}
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleViewClick()
            }}
            className="flex-1 bg-blue-600 text-white py-3 px-4 min-h-[44px] rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors font-medium text-sm focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label={`View details for ${listing.card.name}`}
          >
            View Details
          </button>
          <button
            onClick={handleWishlistClick}
            className="flex items-center justify-center bg-gray-100 text-gray-700 min-w-[44px] min-h-[44px] p-2 rounded-lg hover:bg-gray-200 active:bg-gray-300 transition-colors focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            title="Add to Wishlist"
            aria-label={`Add ${listing.card.name} to wishlist`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}
