import { useState } from 'react'

interface Post {
  id: string
  author: string
  avatar?: string
  title: string
  content: string
  likes: number
  comments: number
  timestamp: string
  category: string
}

export default function CommunityPage() {
  const [activeCategory, setActiveCategory] = useState('all')

  const posts: Post[] = [
    {
      id: '1',
      author: 'ash_ketchum',
      title: 'Just pulled a Charizard from a Base Set booster!',
      content:
        "Can't believe my luck! After years of collecting, I finally pulled the card I've been dreaming of. The condition is near mint too!",
      likes: 45,
      comments: 12,
      timestamp: '2 hours ago',
      category: 'pulls',
    },
    {
      id: '2',
      author: 'misty_waterflower',
      title: 'Best way to protect holographic cards?',
      content:
        "I've been collecting for a while and want to make sure my holos stay in perfect condition. What sleeves and storage do you recommend?",
      likes: 23,
      comments: 18,
      timestamp: '5 hours ago',
      category: 'discussion',
    },
    {
      id: '3',
      author: 'brock_harrison',
      title: 'Fossil Set appreciation thread',
      content:
        "The Fossil set doesn't get enough love! The artwork is amazing and the cards are still affordable. What's your favorite from this set?",
      likes: 31,
      comments: 9,
      timestamp: '1 day ago',
      category: 'discussion',
    },
    {
      id: '4',
      author: 'pokemon_master',
      title: 'Completed my Base Set collection!',
      content:
        'After 2 years of trading and collecting, I finally have all 102 cards from the Base Set. Feeling accomplished!',
      likes: 67,
      comments: 24,
      timestamp: '2 days ago',
      category: 'collection',
    },
  ]

  const categories = [
    { id: 'all', name: 'All Posts', icon: '📋' },
    { id: 'pulls', name: 'Card Pulls', icon: '🎴' },
    { id: 'discussion', name: 'Discussion', icon: '💬' },
    { id: 'collection', name: 'Collections', icon: '📚' },
    { id: 'trading', name: 'Trading', icon: '🔄' },
  ]

  const filteredPosts =
    activeCategory === 'all' ? posts : posts.filter(p => p.category === activeCategory)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Community</h1>
          <p className="text-gray-600 mt-2">
            Connect with fellow collectors, share your pulls, and discuss all things Pokémon TCG
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="font-semibold text-gray-900 mb-4">Categories</h2>
              <div className="space-y-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full text-left px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                      activeCategory === category.id
                        ? 'bg-pokemon-blue text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span>{category.icon}</span>
                    <span>{category.name}</span>
                  </button>
                ))}
              </div>

              {/* Community Stats */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">Community Stats</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Members</span>
                    <span className="font-semibold">12,458</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Posts Today</span>
                    <span className="font-semibold">234</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Now</span>
                    <span className="font-semibold text-green-600">1,023</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Create Post Button */}
            <button className="w-full bg-white rounded-lg shadow-md p-4 mb-6 text-left hover:bg-gray-50 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                  </svg>
                </div>
                <span className="text-gray-500">Share your thoughts with the community...</span>
              </div>
            </button>

            {/* Posts */}
            <div className="space-y-4">
              {filteredPosts.map(post => (
                <div key={post.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                  {/* Post Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-pokemon-blue rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {post.author.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{post.author}</p>
                      <p className="text-sm text-gray-500">{post.timestamp}</p>
                    </div>
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {post.category}
                    </span>
                  </div>

                  {/* Post Content */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h3>
                  <p className="text-gray-700 mb-4">{post.content}</p>

                  {/* Post Actions */}
                  <div className="flex items-center gap-6 pt-4 border-t border-gray-200">
                    <button className="flex items-center gap-2 text-gray-600 hover:text-pokemon-red transition">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                      </svg>
                      <span className="font-medium">{post.likes}</span>
                    </button>
                    <button className="flex items-center gap-2 text-gray-600 hover:text-pokemon-blue transition">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="font-medium">{post.comments}</span>
                    </button>
                    <button className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition ml-auto">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                        />
                      </svg>
                      <span className="font-medium">Share</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
