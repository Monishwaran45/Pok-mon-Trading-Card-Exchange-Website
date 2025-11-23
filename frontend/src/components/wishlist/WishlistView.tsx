import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../types'

interface WishlistItem {
  id: string
  userId: string
  cardId: string
  createdAt: string
  card: Card
  availableListings?: number
}

export function WishlistView() {
  const { user } = useAuthStore()
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchWishlist()
    }
  }, [user])

  const fetchWishlist = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/wishlist', {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Failed to load wishlist')
      }

      const data = await response.json()
      setWishlistItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load wishlist')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveFromWishlist = async (cardId: string) => {
    if (!confirm('Remove this card from your wishlist?')) {
      return
    }

    setRemovingId(cardId)
    try {
      const response = await fetch(`/api/wishlist/${cardId}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Failed to remove from wishlist')
      }

      // Update local state
      setWishlistItems((prev) => prev.filter((item) => item.cardId !== cardId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove from wishlist')
    } finally {
      setRemovingId(null)
    }
  }

  const handleViewListings = (cardName: string) => {
    // Navigate to browse page with search for this card
    window.location.href = `/browse?search=${encodeURIComponent(cardName)}`
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Please log in to view your wishlist</p>
      </div>
    )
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
        <button
          onClick={fetchWishlist}
          className="mt-2 text-sm text-red-700 underline hover:text-red-800"
        >
          Try again
        </button>
      </div>
    )
  }

  if (wishlistItems.length === 0) {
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
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No wishlist items</h3>
        <p className="mt-1 text-sm text-gray-500">
          Start adding cards you're looking for to your wishlist
        </p>
        <button
          onClick={() => (window.location.href = '/browse')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Browse Cards
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Wishlist</h2>
        <span className="text-sm text-gray-600">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'card' : 'cards'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {wishlistItems.map((item) => (
          <div
            key={item.id}
            className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-white"
          >
            {/* Card Image */}
            <div className="relative">
              <img
                src={item.card.imageUrl}
                alt={item.card.name}
                className="w-full h-64 object-cover"
              />
              
              {/* Availability Indicator */}
              {item.availableListings !== undefined && (
                <div className="absolute top-2 right-2">
                  {item.availableListings > 0 ? (
                    <span className="px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded-full shadow-lg">
                      {item.availableListings} Available
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-gray-500 text-white text-xs font-semibold rounded-full shadow-lg">
                      Not Available
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Card Details */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-1 truncate">
                {item.card.name}
              </h3>
              <p className="text-sm text-gray-600 mb-1">
                {item.card.set} • #{item.card.cardNumber}
              </p>
              <p className="text-xs text-gray-500 mb-3">
                {item.card.rarity} • {item.card.releaseYear}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleViewListings(item.card.name)}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Listings
                </button>
                <button
                  onClick={() => handleRemoveFromWishlist(item.cardId)}
                  disabled={removingId === item.cardId}
                  className="px-3 py-2 border border-red-300 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
                  title="Remove from wishlist"
                >
                  {removingId === item.cardId ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                  ) : (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              </div>

              {/* Added Date */}
              <p className="text-xs text-gray-400 mt-2">
                Added {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
