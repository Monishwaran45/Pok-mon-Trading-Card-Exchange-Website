import { useState, useEffect } from 'react'
import { CardListingWithRelations, CardCondition } from '../../types'

interface CardDetailModalProps {
  listing: CardListingWithRelations
  isOpen: boolean
  onClose: () => void
  onTrade?: (listingId: string) => void
  onBuy?: (listingId: string) => void
  similarCards?: CardListingWithRelations[]
}

const conditionLabels: Record<CardCondition, string> = {
  [CardCondition.MINT]: 'Mint',
  [CardCondition.NEAR_MINT]: 'Near Mint',
  [CardCondition.EXCELLENT]: 'Excellent',
  [CardCondition.GOOD]: 'Good',
  [CardCondition.PLAYED]: 'Played',
  [CardCondition.POOR]: 'Poor',
}

export default function CardDetailModal({
  listing,
  isOpen,
  onClose,
  onTrade,
  onBuy,
  similarCards = [],
}: CardDetailModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 })

  const images = listing.images.length > 0 ? listing.images : [listing.card.imageUrl]
  const selectedImage = images[selectedImageIndex]

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleEscape)
      // Focus the modal when it opens
      const modalElement = document.querySelector('[role="dialog"]') as HTMLElement
      if (modalElement) {
        modalElement.focus()
      }
    }
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoomPosition({ x, y })
  }

  const handleTradeClick = () => {
    if (onTrade) {
      onTrade(listing.id)
    }
  }

  const handleBuyClick = () => {
    if (onBuy) {
      onBuy(listing.id)
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="card-detail-title">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose} aria-hidden="true" />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
            aria-label="Close card details"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Left Column - Images */}
            <div>
              {/* Main Image with Zoom */}
              <div
                className="relative bg-gray-100 rounded-lg overflow-hidden mb-4 cursor-zoom-in"
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
              >
                <img
                  src={selectedImage}
                  alt={listing.card.name}
                  className="w-full h-auto"
                  style={
                    isZoomed
                      ? {
                          transform: 'scale(2)',
                          transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                          transition: 'transform 0.1s ease-out',
                        }
                      : undefined
                  }
                />
              </div>

              {/* Thumbnail Gallery */}
              {images.length > 1 && (
                <nav className="flex gap-2 overflow-x-auto" aria-label="Card image gallery">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImageIndex === index ? 'border-blue-600' : 'border-gray-300 hover:border-gray-400'
                      }`}
                      aria-label={`View image ${index + 1} of ${images.length}`}
                      aria-current={selectedImageIndex === index ? 'true' : 'false'}
                    >
                      <img src={image} alt={`${listing.card.name} view ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </nav>
              )}
            </div>

            {/* Right Column - Details */}
            <div>
              {/* Card Name and Set */}
              <h2 id="card-detail-title" className="text-3xl font-bold text-gray-900 mb-2">{listing.card.name}</h2>
              <p className="text-lg text-gray-600 mb-4">
                {listing.card.set} • #{listing.card.cardNumber}
              </p>

              {/* Card Metadata */}
              <dl className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Rarity:</dt>
                  <dd className="font-semibold text-yellow-600">{listing.card.rarity}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Type:</dt>
                  <dd className="font-semibold">{listing.card.type.join(', ')}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Release Year:</dt>
                  <dd className="font-semibold">{listing.card.releaseYear}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Condition:</dt>
                  <dd className="font-semibold">{conditionLabels[listing.condition]}</dd>
                </div>
              </dl>

              {/* Price */}
              <div className="mb-6">
                <div className="text-4xl font-bold text-blue-600">
                  {listing.isTradeOnly ? 'Trade Only' : `$${listing.price?.toFixed(2)}`}
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{listing.description}</p>
              </div>

              {/* Seller Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Seller Information</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-xl font-semibold text-gray-600">
                    {listing.user.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{listing.user.username}</span>
                      {listing.user.isVerified && (
                        <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Verified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                        </svg>
                        <span className="font-medium">{listing.user.rating.toFixed(1)}</span>
                      </div>
                      <span>•</span>
                      <span>{listing.user.totalTrades} trades</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!listing.isTradeOnly && (
                  <button
                    onClick={handleBuyClick}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg"
                  >
                    Buy Now
                  </button>
                )}
                <button
                  onClick={handleTradeClick}
                  className={`${
                    listing.isTradeOnly ? 'flex-1' : 'flex-1'
                  } bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors font-semibold text-lg`}
                >
                  Make Offer
                </button>
              </div>
            </div>
          </div>

          {/* Similar Cards Section */}
          {similarCards.length > 0 && (
            <section className="border-t border-gray-200 p-8" aria-labelledby="similar-cards-heading">
              <h3 id="similar-cards-heading" className="text-2xl font-bold text-gray-900 mb-6">Similar Cards</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {similarCards.slice(0, 5).map((card) => (
                  <div
                    key={card.id}
                    className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer"
                  >
                    <img
                      src={card.images[0] || card.card.imageUrl}
                      alt={card.card.name}
                      className="w-full h-40 object-cover rounded-t-lg"
                    />
                    <div className="p-3">
                      <h4 className="font-semibold text-sm text-gray-900 truncate">{card.card.name}</h4>
                      <p className="text-sm text-gray-600 truncate">{card.card.set}</p>
                      <p className="text-lg font-bold text-blue-600 mt-1">
                        {card.isTradeOnly ? 'Trade' : `$${card.price?.toFixed(2)}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
