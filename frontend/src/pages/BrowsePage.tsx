import { useState } from 'react'
import Sidebar from '../components/layout/Sidebar'
import { CardGrid, CardDetailModal } from '../components/cards'
import { SearchBar, SearchSuggestion, SortDropdown, SortOption } from '../components/search'
import { CardListingWithRelations, CardCondition, CardListingStatus } from '../types'

// Mock data for demonstration
const mockListings: CardListingWithRelations[] = [
  {
    id: '1',
    userId: 'user1',
    cardId: 'card1',
    title: 'Charizard - Base Set - Mint Condition',
    description: 'Beautiful mint condition Charizard from the original Base Set. No scratches or wear.',
    condition: CardCondition.MINT,
    price: 500.00,
    isTradeOnly: false,
    images: ['https://images.pokemontcg.io/base1/4_hires.png'],
    status: CardListingStatus.ACTIVE,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    user: {
      id: 'user1',
      email: 'trainer@pokemon.com',
      username: 'PokeMaster',
      isVerified: true,
      rating: 4.8,
      totalTrades: 42,
      createdAt: new Date().toISOString(),
    },
    card: {
      id: 'card1',
      name: 'Charizard',
      set: 'Base Set',
      cardNumber: '4',
      rarity: 'Holo Rare',
      type: ['Fire'],
      imageUrl: 'https://images.pokemontcg.io/base1/4_hires.png',
      releaseYear: 1999,
    },
  },
  {
    id: '2',
    userId: 'user2',
    cardId: 'card2',
    title: 'Pikachu - Base Set',
    description: 'Classic Pikachu card in excellent condition.',
    condition: CardCondition.EXCELLENT,
    price: 15.00,
    isTradeOnly: false,
    images: ['https://images.pokemontcg.io/base1/58_hires.png'],
    status: CardListingStatus.ACTIVE,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    user: {
      id: 'user2',
      email: 'collector@pokemon.com',
      username: 'CardCollector',
      isVerified: false,
      rating: 4.2,
      totalTrades: 15,
      createdAt: new Date().toISOString(),
    },
    card: {
      id: 'card2',
      name: 'Pikachu',
      set: 'Base Set',
      cardNumber: '58',
      rarity: 'Common',
      type: ['Electric'],
      imageUrl: 'https://images.pokemontcg.io/base1/58_hires.png',
      releaseYear: 1999,
    },
  },
]

interface FilterState {
  types: string[]
  rarities: string[]
  sets: string[]
  conditions: string[]
  priceRange: { min: string; max: string }
}

export default function BrowsePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [selectedListing, setSelectedListing] = useState<CardListingWithRelations | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    types: [],
    rarities: [],
    sets: [],
    conditions: [],
    priceRange: { min: '', max: '' }
  })
  const [sortBy, setSortBy] = useState<SortOption>('relevance')

  const handleViewDetails = (listing: CardListingWithRelations) => {
    setSelectedListing(listing)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedListing(null)
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setIsSearching(true)
    
    // TODO: Replace with actual API call
    // fetch(`/api/listings/search?q=${encodeURIComponent(query)}`)
    //   .then(res => res.json())
    //   .then(data => {
    //     setListings(data)
    //     setIsSearching(false)
    //   })
    
    // Mock search - filter existing listings
    setTimeout(() => {
      setIsSearching(false)
    }, 500)
  }

  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    console.log('Selected suggestion:', suggestion)
  }

  const clearSearch = () => {
    setSearchQuery('')
  }

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters)
    
    // TODO: Replace with actual API call
    // fetch(`/api/listings?${buildFilterQueryString(newFilters)}`)
    //   .then(res => res.json())
    //   .then(data => setListings(data))
    
    console.log('Filters changed:', newFilters)
  }

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort)
    
    // TODO: Replace with actual API call
    // fetch(`/api/listings?sort=${newSort}`)
    //   .then(res => res.json())
    //   .then(data => setListings(data))
    
    console.log('Sort changed:', newSort)
  }

  return (
    <div className="flex">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        filters={filters}
        onFilterChange={handleFilterChange}
      />
      <div className="flex-1 p-4 lg:p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Browse Cards</h1>
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 active:bg-gray-400 transition-colors font-medium text-sm"
              aria-label={isSidebarOpen ? 'Hide filters' : 'Show filters'}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span className="hidden sm:inline">{isSidebarOpen ? 'Hide' : 'Show'} Filters</span>
              <span className="sm:hidden">Filters</span>
            </button>
          </div>

          {/* Search Bar */}
          <SearchBar
            onSearch={handleSearch}
            onSuggestionSelect={handleSuggestionSelect}
            placeholder="Search for Pokémon cards..."
            className="mb-4"
          />

          {/* Search Results Info and Sort */}
          <div className="flex items-center justify-between gap-4">
            {searchQuery ? (
              <div className="flex-1 py-2 px-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  {isSearching ? (
                    'Searching...'
                  ) : (
                    <>
                      Showing results for <span className="font-semibold">"{searchQuery}"</span>
                    </>
                  )}
                </p>
                <button
                  onClick={clearSearch}
                  className="text-sm text-pokemon-red hover:underline mt-1"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="flex-1">
                <p className="text-sm text-gray-600">
                  {mockListings.length} cards available
                </p>
              </div>
            )}
            
            <SortDropdown value={sortBy} onChange={handleSortChange} />
          </div>
        </div>
        
        <CardGrid 
          listings={mockListings}
          isLoading={isSearching}
          onLoadMore={() => console.log('Load more')}
          hasMore={false}
          onViewDetails={handleViewDetails}
          onAddToWishlist={(cardId) => console.log('Add to wishlist:', cardId)}
        />
      </div>

      {selectedListing && (
        <CardDetailModal
          listing={selectedListing}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onTrade={(id) => console.log('Trade:', id)}
          onBuy={(id) => console.log('Buy:', id)}
          similarCards={mockListings.filter(l => l.id !== selectedListing.id)}
        />
      )}
    </div>
  )
}
