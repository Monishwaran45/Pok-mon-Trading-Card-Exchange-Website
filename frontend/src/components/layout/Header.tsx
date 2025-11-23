import { Link } from 'react-router-dom'
import { useState } from 'react'

interface HeaderProps {
  isAuthenticated?: boolean
  onSearch?: (query: string) => void
}

export default function Header({ isAuthenticated = false, onSearch }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery)
    }
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50" role="banner">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center space-x-2" aria-label="Pokémon TCG Exchange Home">
            <div className="w-10 h-10 bg-pokemon-red rounded-full flex items-center justify-center" aria-hidden="true">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <span className="text-xl font-bold text-pokemon-red hidden md:inline">
              Pokémon TCG Exchange
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6" aria-label="Main navigation">
            <Link to="/browse" className="text-gray-700 hover:text-pokemon-red transition">
              Browse
            </Link>
            <Link to="/sell" className="text-gray-700 hover:text-pokemon-red transition">
              Sell
            </Link>
            <Link to="/trade" className="text-gray-700 hover:text-pokemon-red transition">
              Trade
            </Link>
            <Link to="/community" className="text-gray-700 hover:text-pokemon-red transition">
              Community
            </Link>
          </nav>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-md mx-4" role="search">
            <div className="relative w-full">
              <label htmlFor="header-search" className="sr-only">Search cards</label>
              <input
                id="header-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cards..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pokemon-blue"
                aria-label="Search cards"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-pokemon-blue"
                aria-label="Submit search"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          {/* User Menu */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/wishlist"
                  className="hidden md:flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-700 hover:text-pokemon-red transition"
                  aria-label="Wishlist"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </Link>
                <Link
                  to="/messages"
                  className="hidden md:flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-700 hover:text-pokemon-red transition relative"
                  aria-label="Messages"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </Link>
                <Link
                  to="/notifications"
                  className="hidden md:flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-700 hover:text-pokemon-red transition relative"
                  aria-label="Notifications, 3 unread"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="absolute top-0 right-0 bg-pokemon-red text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1" aria-hidden="true">
                    3
                  </span>
                </Link>
                <Link
                  to="/profile"
                  className="hidden md:flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-700 hover:text-pokemon-red transition"
                  aria-label="Profile"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden md:flex items-center justify-center min-w-[44px] min-h-[44px] px-3 text-gray-700 hover:text-pokemon-red transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="hidden md:flex items-center justify-center min-h-[44px] bg-pokemon-red text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                >
                  Sign Up
                </Link>
              </>
            )}

            {/* Mobile Menu Button - Touch-friendly size */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-700 -mr-2"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu - Touch-optimized */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t" role="navigation" aria-label="Mobile navigation">
            <form onSubmit={handleSearch} className="mb-4" role="search">
              <label htmlFor="mobile-search" className="sr-only">Search cards</label>
              <input
                id="mobile-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cards..."
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pokemon-blue"
                aria-label="Search cards on mobile"
              />
            </form>
            <nav className="flex flex-col space-y-1" aria-label="Mobile menu links">
              <Link 
                to="/browse" 
                className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Browse
              </Link>
              <Link 
                to="/sell" 
                className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sell
              </Link>
              <Link 
                to="/trade" 
                className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Trade
              </Link>
              <Link 
                to="/community" 
                className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Community
              </Link>
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/wishlist" 
                    className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Wishlist
                  </Link>
                  <Link 
                    to="/messages" 
                    className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Messages
                  </Link>
                  <Link 
                    to="/notifications" 
                    className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Notifications
                  </Link>
                  <Link 
                    to="/profile" 
                    className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="flex items-center min-h-[44px] px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-pokemon-red transition rounded-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="flex items-center justify-center min-h-[44px] mt-2 bg-pokemon-red text-white px-4 py-3 text-base rounded-lg hover:bg-red-600 transition"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
