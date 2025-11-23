import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { RatingAnalytics } from '../components/analytics'
import { api } from '../utils/api'

interface Review {
  id: string
  rating: number
  comment: string
  createdAt: string
  reviewer: {
    username: string
    profilePicture?: string
  }
}

export default function AnalyticsPage() {
  const { userId } = useParams<{ userId: string }>()
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0 })
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch user info
        const userResponse = await api.get(`/users/${userId}`)
        setUser(userResponse.data.user)

        // Fetch reviews
        const reviewsResponse = await api.get(`/users/${userId}/reviews`)
        setReviews(reviewsResponse.data.reviews || [])
        setStats({
          averageRating: reviewsResponse.data.stats?.averageRating || 0,
          totalReviews: reviewsResponse.data.reviews?.length || 0,
        })
      } catch (error) {
        console.error('Failed to fetch analytics data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (userId) {
      fetchData()
    }
  }, [userId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pokemon-red mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {user?.profilePicture && (
              <img
                src={user.profilePicture}
                alt={user.username}
                className="w-16 h-16 rounded-full object-cover border-2 border-pokemon-red"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {user?.username}'s Rating Analytics
              </h1>
              <p className="text-gray-600 mt-1">
                Comprehensive analysis of user ratings and reviews
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Dashboard */}
        {stats.totalReviews > 0 ? (
          <RatingAnalytics
            reviews={reviews}
            averageRating={stats.averageRating}
            totalReviews={stats.totalReviews}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">No Reviews Yet</h2>
            <p className="text-gray-600">
              This user hasn't received any reviews yet. Complete a transaction to leave the first
              review!
            </p>
          </div>
        )}

        {/* Recent Reviews */}
        {reviews.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Recent Reviews</h2>
            <div className="space-y-4">
              {reviews.slice(0, 5).map(review => (
                <div key={review.id} className="border-b border-gray-200 pb-4 last:border-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {review.reviewer.username}
                      </span>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
