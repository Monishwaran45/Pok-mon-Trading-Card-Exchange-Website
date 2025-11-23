import { Link } from 'react-router-dom'

interface UserProfileProps {
  user: {
    id: string
    username: string
    email: string
    profilePicture?: string
    bio?: string
    isVerified: boolean
    rating: number
    totalTrades: number
    createdAt: string
  }
  isOwnProfile?: boolean
}

export default function UserProfile({ user, isOwnProfile = false }: UserProfileProps) {
  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-pokemon-red to-pokemon-blue h-32"></div>
      
      <div className="px-6 pb-6">
        {/* Profile Picture and Basic Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-16 mb-4">
          <div className="relative">
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={`${user.username}'s profile`}
                className="w-32 h-32 rounded-full border-4 border-white object-cover"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-300 flex items-center justify-center">
                <svg className="w-16 h-16 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
            )}
            {user.isVerified && (
              <div className="absolute bottom-0 right-0 bg-pokemon-blue rounded-full p-1 border-2 border-white">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              </div>
            )}
          </div>

          <div className="mt-4 sm:mt-0 sm:ml-6 text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
              {user.isVerified && (
                <span className="text-xs bg-pokemon-blue text-white px-2 py-1 rounded-full">
                  Verified
                </span>
              )}
            </div>
            {user.bio && (
              <p className="text-gray-600 mt-2">{user.bio}</p>
            )}
          </div>

          <div className="mt-4 sm:mt-0 flex flex-wrap gap-2 justify-center sm:justify-start">
            {isOwnProfile && (
              <Link
                to="/profile/edit"
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
              >
                Edit Profile
              </Link>
            )}
            <Link
              to={`/analytics/${user.id}`}
              className="px-4 py-2 bg-pokemon-blue text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              Rating Analytics
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 py-4 border-t border-b border-gray-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-pokemon-red">{user.totalTrades}</div>
            <div className="text-sm text-gray-600">Trades</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <span className="text-2xl font-bold text-pokemon-yellow">{user.rating.toFixed(1)}</span>
              <svg className="w-6 h-6 text-pokemon-yellow" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            </div>
            <div className="text-sm text-gray-600">Rating</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-pokemon-blue">{memberSince}</div>
            <div className="text-sm text-gray-600">Member Since</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6">
          <div className="border-b border-gray-200">
            <nav className="flex gap-8">
              <button className="py-2 border-b-2 border-pokemon-red text-pokemon-red font-medium">
                Active Listings
              </button>
              <button className="py-2 text-gray-600 hover:text-gray-900">
                Reviews
              </button>
              <button className="py-2 text-gray-600 hover:text-gray-900">
                Trade History
              </button>
            </nav>
          </div>

          {/* Content Area */}
          <div className="mt-6">
            <p className="text-gray-600 text-center py-8">
              No active listings at the moment
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
