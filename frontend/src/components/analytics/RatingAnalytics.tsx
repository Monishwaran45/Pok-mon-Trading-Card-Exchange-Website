import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface Review {
  id: string
  rating: number
  createdAt: string
  comment: string
}

interface RatingAnalyticsProps {
  reviews: Review[]
  averageRating: number
  totalReviews: number
}

const COLORS = ['#EE1515', '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF']

export function RatingAnalytics({ reviews, averageRating, totalReviews }: RatingAnalyticsProps) {
  const ratingDistribution = useMemo(() => {
    const distribution = [
      { rating: '5 Stars', count: 0, value: 5 },
      { rating: '4 Stars', count: 0, value: 4 },
      { rating: '3 Stars', count: 0, value: 3 },
      { rating: '2 Stars', count: 0, value: 2 },
      { rating: '1 Star', count: 0, value: 1 },
    ]

    reviews.forEach(review => {
      const index = 5 - review.rating
      if (index >= 0 && index < 5) {
        distribution[index].count++
      }
    })

    return distribution
  }, [reviews])

  const ratingTrend = useMemo(() => {
    const last30Days = reviews
      .filter(review => {
        const reviewDate = new Date(review.createdAt)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        return reviewDate >= thirtyDaysAgo
      })
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

    const trendData: { date: string; rating: number; average: number }[] = []
    let runningTotal = 0
    let count = 0

    last30Days.forEach(review => {
      runningTotal += review.rating
      count++
      const date = new Date(review.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
      trendData.push({
        date,
        rating: review.rating,
        average: Number((runningTotal / count).toFixed(2)),
      })
    })

    return trendData
  }, [reviews])

  const pieData = useMemo(() => {
    return ratingDistribution
      .filter(item => item.count > 0)
      .map(item => ({
        name: item.rating,
        value: item.count,
      }))
  }, [ratingDistribution])

  const percentage = (count: number) => {
    return totalReviews > 0 ? ((count / totalReviews) * 100).toFixed(1) : '0.0'
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Average Rating</div>
          <div className="text-3xl font-bold text-pokemon-red">{averageRating.toFixed(1)}</div>
          <div className="text-sm text-gray-500 mt-1">out of 5.0</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Reviews</div>
          <div className="text-3xl font-bold text-pokemon-blue">{totalReviews}</div>
          <div className="text-sm text-gray-500 mt-1">all time</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">5-Star Reviews</div>
          <div className="text-3xl font-bold text-green-600">
            {percentage(ratingDistribution[0].count)}%
          </div>
          <div className="text-sm text-gray-500 mt-1">
            {ratingDistribution[0].count} reviews
          </div>
        </div>
      </div>

      {/* Rating Distribution Bar Chart */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Rating Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={ratingDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="rating" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#EE1515" name="Number of Reviews" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Trend Line Chart */}
        {ratingTrend.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Rating Trend (Last 30 Days)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={ratingTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="#3B4CCA"
                  name="Individual Rating"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="average"
                  stroke="#EE1515"
                  name="Running Average"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Rating Distribution Pie Chart */}
        {pieData.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Rating Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Detailed Rating Bars */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Detailed Breakdown</h3>
        <div className="space-y-3">
          {ratingDistribution.map((item, index) => (
            <div key={item.rating} className="flex items-center gap-4">
              <div className="w-20 text-sm font-medium text-gray-700">{item.rating}</div>
              <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${percentage(item.count)}%`,
                    backgroundColor: COLORS[index],
                  }}
                />
              </div>
              <div className="w-16 text-sm text-gray-600 text-right">
                {item.count} ({percentage(item.count)}%)
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
