import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'

interface TradeOfferModalProps {
  isOpen: boolean
  onClose: () => void
  listing: {
    id: string
    title: string
    price?: number
    isTradeOnly: boolean
    card?: {
      name: string
      imageUrl: string
    }
  }
  onOfferSubmitted?: () => void
}

export function TradeOfferModal({
  isOpen,
  onClose,
  listing,
  onOfferSubmitted,
}: TradeOfferModalProps) {
  const { user } = useAuthStore()
  const [offerType, setOfferType] = useState<'cards' | 'cash' | 'both'>('cash')
  const [offeredAmount, setOfferedAmount] = useState<string>(
    listing.price?.toString() || ''
  )
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!user) {
      setError('You must be logged in to make an offer')
      return
    }

    if (!message.trim()) {
      setError('Please include a message with your offer')
      return
    }

    if (offerType === 'cash' || offerType === 'both') {
      const amount = parseFloat(offeredAmount)
      if (isNaN(amount) || amount <= 0) {
        setError('Please enter a valid amount')
        return
      }
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/trades/offers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          listingId: listing.id,
          offeredCards: [], // TODO: Implement card selection
          offeredAmount:
            offerType === 'cash' || offerType === 'both'
              ? parseFloat(offeredAmount)
              : undefined,
          message: message.trim(),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Failed to submit offer')
      }

      // Success
      onOfferSubmitted?.()
      onClose()
      
      // Reset form
      setMessage('')
      setOfferedAmount(listing.price?.toString() || '')
      setOfferType('cash')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit offer')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Make an Offer</h2>
              <p className="text-sm text-gray-600 mt-1">{listing.title}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close modal"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Card Preview */}
          {listing.card && (
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg mb-6">
              <img
                src={listing.card.imageUrl}
                alt={listing.card.name}
                className="w-20 h-28 object-cover rounded"
              />
              <div>
                <h3 className="font-semibold text-gray-900">{listing.card.name}</h3>
                {listing.price && !listing.isTradeOnly && (
                  <p className="text-lg font-bold text-blue-600 mt-1">
                    ${listing.price.toFixed(2)}
                  </p>
                )}
                {listing.isTradeOnly && (
                  <p className="text-sm text-gray-600 mt-1">Trade Only</p>
                )}
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Offer Form */}
          <form onSubmit={handleSubmit}>
            {/* Offer Type Selection - Touch-optimized */}
            {!listing.isTradeOnly && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Offer Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setOfferType('cash')}
                    className={`p-3 min-h-[44px] border-2 rounded-lg text-sm font-medium transition-colors ${
                      offerType === 'cash'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300 active:bg-gray-50'
                    }`}
                  >
                    Cash Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setOfferType('cards')}
                    className={`p-3 min-h-[44px] border-2 rounded-lg text-sm font-medium transition-colors ${
                      offerType === 'cards'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300 active:bg-gray-50'
                    }`}
                  >
                    Cards Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setOfferType('both')}
                    className={`p-3 min-h-[44px] border-2 rounded-lg text-sm font-medium transition-colors ${
                      offerType === 'both'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300 active:bg-gray-50'
                    }`}
                  >
                    Cards + Cash
                  </button>
                </div>
              </div>
            )}

            {/* Cash Amount Input - Touch-optimized */}
            {(offerType === 'cash' || offerType === 'both') && (
              <div className="mb-6">
                <label
                  htmlFor="offeredAmount"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Offer Amount ($)
                </label>
                <input
                  type="number"
                  id="offeredAmount"
                  value={offeredAmount}
                  onChange={(e) => setOfferedAmount(e.target.value)}
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-3 min-h-[44px] text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter amount"
                  required
                />
              </div>
            )}

            {/* Cards Selection (Placeholder) */}
            {(offerType === 'cards' || offerType === 'both') && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cards to Offer
                </label>
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
                  <p className="text-sm text-gray-500">
                    Card selection coming soon
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    For now, please describe the cards in your message
                  </p>
                </div>
              </div>
            )}

            {/* Message - Touch-optimized */}
            <div className="mb-6">
              <label
                htmlFor="message"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={500}
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Introduce yourself and explain your offer..."
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {message.length}/500 characters
              </p>
            </div>

            {/* Action Buttons - Touch-optimized */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 min-h-[44px] border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors font-medium"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 min-h-[44px] bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Offer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
