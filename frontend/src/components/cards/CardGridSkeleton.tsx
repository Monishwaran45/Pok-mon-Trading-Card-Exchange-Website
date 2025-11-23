interface CardGridSkeletonProps {
  count?: number
}

export default function CardGridSkeleton({ count = 12 }: CardGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse"
        >
          {/* Image skeleton */}
          <div className="w-full h-64 bg-gray-300" />

          {/* Content skeleton */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <div className="h-5 bg-gray-300 rounded w-3/4" />

            {/* Set and rarity */}
            <div className="flex gap-2">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-1/4" />
            </div>

            {/* Price */}
            <div className="h-6 bg-gray-300 rounded w-1/2" />

            {/* Seller info */}
            <div className="flex items-center gap-2 pt-2">
              <div className="w-6 h-6 bg-gray-300 rounded-full" />
              <div className="h-4 bg-gray-200 rounded w-1/3" />
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-2">
              <div className="h-9 bg-gray-300 rounded flex-1" />
              <div className="h-9 bg-gray-300 rounded w-9" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
