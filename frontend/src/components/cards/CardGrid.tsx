import { useEffect, useRef, useState } from 'react'
import { CardListingWithRelations } from '../../types'
import CardListingCard from './CardListingCard'
import CardGridSkeleton from './CardGridSkeleton'

interface CardGridProps {
  listings: CardListingWithRelations[]
  isLoading?: boolean
  onLoadMore?: () => void
  hasMore?: boolean
  onViewDetails?: (listing: CardListingWithRelations) => void
  onAddToWishlist?: (cardId: string) => void
}

export default function CardGrid({ 
  listings, 
  isLoading = false, 
  onLoadMore, 
  hasMore = false,
  onViewDetails,
  onAddToWishlist,
}: CardGridProps) {
  const observerTarget = useRef<HTMLDivElement>(null)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  useEffect(() => {
    if (!onLoadMore || !hasMore || isLoading) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore) {
          setIsLoadingMore(true)
          onLoadMore()
          setTimeout(() => setIsLoadingMore(false), 500)
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [onLoadMore, hasMore, isLoading, isLoadingMore])

  if (isLoading && listings.length === 0) {
    return <CardGridSkeleton count={12} />
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-6xl mb-4">🎴</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No cards found</h3>
        <p className="text-gray-500">Try adjusting your search or filters</p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {listings.map((listing) => (
          <CardListingCard 
            key={listing.id} 
            listing={listing}
            onViewDetails={onViewDetails}
            onAddToWishlist={onAddToWishlist}
          />
        ))}
      </div>

      {/* Lazy loading trigger */}
      {hasMore && (
        <div ref={observerTarget} className="mt-8">
          {isLoadingMore && <CardGridSkeleton count={4} />}
        </div>
      )}
    </div>
  )
}
