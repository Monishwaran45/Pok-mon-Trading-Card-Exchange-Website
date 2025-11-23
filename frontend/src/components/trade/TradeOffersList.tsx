import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'

interface TradeOffer {
  id: string
  listingId: string
  offererId: string
  offeredAmount?: number
  message: string
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'
  createdAt: string
  expiresAt: string
  listing: {
    id: string
    title: string
    card?: {
      name: string
      imageUrl: string
    }
  }
  offerer: {
    id: string
    username: string
    profilePicture?: string
    isVerified: boolean
    rating: number
  }
}

interface TradeOffersListProps {
  listingId?: string
  showReceivedOnly?: boolean
  showSentOnly?: boolean
  type?: 'received' | 'sent'
}

export function TradeOffersList({
  listingId,
  showReceivedOnly = false,
  showSentOnly = false,
  type,
}: TradeOffersListProps) {
  // Use type prop if provided, otherwise fall back to boolean flags
  const effectiveShowReceivedOnly = type === 'received' || showReceivedOnly
  const effectiveShowSentOnly = type === 'sent' || showSentOnly
  const { user } = useAuthStore()
  const [offers, setOffers] = useState<TradeOffer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [processingOfferId, setProcessingOfferId] = useState<string | null>(null)

  useEffect(() => {
    fetchOffers()
  }, [listingId])

  const fetchOffers = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // In a real implementation, this would fetch from the API
      // For now, we'll show a placeholder
      setOffers([])
    } catch (err) {
      setError('Failed to load offers')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAcceptOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to accept this offer?')) {
      return
    }

    setProcessingOfferId(offerId)
    try {
      const response = await fetch(`/api/trades/offers/${offerId}/accept`, {
        method: 'PUT',
        credentials: 'include',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Failed to accept offer')
      }

      // Refresh offers
      await fetchOffers()
      alert('Offer accepted successfully!')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to accept offer')
    } finally {
      setProcessingOfferId(null)
    }
  }

  const handleDeclineOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to decline this offer?')) {
      return
    }

    setProcessingOfferId(offerId)
    try {
      const response = await fetch(`/api/trades/offers/${offerId}/decline`, {
        method: 'PUT',
        credentials: 'include',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Failed to decline offer')
      }

      // Refresh offers
      await fetchOffers()
      alert('Offer declined')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to decline offer')
    } finally {
      setProcessingOfferId(null)
    }
  }

  const getStatusBadge = (status: TradeOffer['status']) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      ACCEPTED: 'bg-green-100 text-green-800',
      DECLINED: 'bg-red-100 text-red-800',
      EXPIRED: 'bg-gray-100 text-gray-800',
    }

    return (
      <span
        className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}
      >
        {status}
      </span>
    )
  }

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    )
  }

  if (offers.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No offers</h3>
        <p className="mt-1 text-sm text-gray-500">
          {effectiveShowReceivedOnly
            ? "You haven't received any offers yet"
            : effectiveShowSentOnly
            ? "You haven't sent any offers yet"
            : 'No offers to display'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {offers.map((offer) => {
        const isReceived = offer.listing && user?.id !== offer.offererId
        const canRespond =
          isReceived && offer.status === 'PENDING' && !isExpired(offer.expiresAt)

        return (
          <div
            key={offer.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex gap-4">
              {/* Card Image */}
              {offer.listing?.card && (
                <img
                  src={offer.listing.card.imageUrl}
                  alt={offer.listing.card.name}
                  className="w-20 h-28 object-cover rounded"
                />
              )}

              {/* Offer Details */}
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {offer.listing?.title || 'Unknown Listing'}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-600">
                        {isReceived ? 'From' : 'To'}: {offer.offerer.username}
                      </span>
                      {offer.offerer.isVerified && (
                        <svg
                          className="w-4 h-4 text-blue-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(offer.status)}
                </div>

                {/* Offer Amount */}
                {offer.offeredAmount && (
                  <p className="text-lg font-bold text-blue-600 mb-2">
                    ${offer.offeredAmount.toFixed(2)}
                  </p>
                )}

                {/* Message */}
                <p className="text-sm text-gray-700 mb-3">{offer.message}</p>

                {/* Timestamps */}
                <div className="flex gap-4 text-xs text-gray-500 mb-3">
                  <span>
                    Sent: {new Date(offer.createdAt).toLocaleDateString()}
                  </span>
                  <span>
                    Expires: {new Date(offer.expiresAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Action Buttons */}
                {canRespond && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcceptOffer(offer.id)}
                      disabled={processingOfferId === offer.id}
                      className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {processingOfferId === offer.id ? 'Processing...' : 'Accept'}
                    </button>
                    <button
                      onClick={() => handleDeclineOffer(offer.id)}
                      disabled={processingOfferId === offer.id}
                      className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {isExpired(offer.expiresAt) && offer.status === 'PENDING' && (
                  <p className="text-sm text-red-600 font-medium">
                    This offer has expired
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
