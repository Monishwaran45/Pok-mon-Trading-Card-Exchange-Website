import { useState } from 'react'

interface FilterState {
  types: string[]
  rarities: string[]
  sets: string[]
  conditions: string[]
  priceRange: { min: string; max: string }
}

interface SidebarProps {
  filters?: FilterState
  onFilterChange?: (filters: FilterState) => void
  isOpen?: boolean
  onClose?: () => void
}

const POKEMON_TYPES = [
  'Colorless', 'Darkness', 'Dragon', 'Fairy', 'Fighting', 
  'Fire', 'Grass', 'Lightning', 'Metal', 'Psychic', 'Water'
]

const RARITIES = [
  'Common', 'Uncommon', 'Rare', 'Rare Holo', 
  'Ultra Rare', 'Secret Rare', 'Promo'
]

const CONDITIONS = [
  'Mint', 'Near Mint', 'Excellent', 'Good', 'Played', 'Poor'
]

export default function Sidebar({ filters, onFilterChange, isOpen = true, onClose }: SidebarProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(
    filters || {
      types: [],
      rarities: [],
      sets: [],
      conditions: [],
      priceRange: { min: '', max: '' }
    }
  )

  const handleTypeToggle = (type: string) => {
    const newTypes = localFilters.types.includes(type)
      ? localFilters.types.filter(t => t !== type)
      : [...localFilters.types, type]
    
    const newFilters = { ...localFilters, types: newTypes }
    setLocalFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  const handleRarityToggle = (rarity: string) => {
    const newRarities = localFilters.rarities.includes(rarity)
      ? localFilters.rarities.filter(r => r !== rarity)
      : [...localFilters.rarities, rarity]
    
    const newFilters = { ...localFilters, rarities: newRarities }
    setLocalFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  const handleConditionToggle = (condition: string) => {
    const newConditions = localFilters.conditions.includes(condition)
      ? localFilters.conditions.filter(c => c !== condition)
      : [...localFilters.conditions, condition]
    
    const newFilters = { ...localFilters, conditions: newConditions }
    setLocalFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  const handlePriceChange = (field: 'min' | 'max', value: string) => {
    const newFilters = {
      ...localFilters,
      priceRange: { ...localFilters.priceRange, [field]: value }
    }
    setLocalFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  const clearAllFilters = () => {
    const emptyFilters: FilterState = {
      types: [],
      rarities: [],
      sets: [],
      conditions: [],
      priceRange: { min: '', max: '' }
    }
    setLocalFilters(emptyFilters)
    onFilterChange?.(emptyFilters)
  }

  const hasActiveFilters = 
    localFilters.types.length > 0 ||
    localFilters.rarities.length > 0 ||
    localFilters.conditions.length > 0 ||
    localFilters.priceRange.min !== '' ||
    localFilters.priceRange.max !== ''

  if (!isOpen) return null

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Sidebar */}
      <aside className="fixed lg:static inset-y-0 left-0 z-50 lg:z-auto w-full max-w-sm lg:max-w-none lg:w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto transform transition-transform duration-300 ease-in-out" role="complementary" aria-label="Filters">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900" id="filters-heading">Filters</h2>
          <button
            onClick={onClose}
            className="lg:hidden flex items-center justify-center min-w-[44px] min-h-[44px] text-gray-500 hover:text-gray-700 -mr-2"
            aria-label="Close filters"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

      {/* Clear All Button - Touch-friendly */}
      {hasActiveFilters && (
        <button
          onClick={clearAllFilters}
          className="w-full mb-4 px-4 py-3 min-h-[44px] text-sm font-medium text-pokemon-red border-2 border-pokemon-red rounded-lg hover:bg-pokemon-red hover:text-white transition active:scale-95"
        >
          Clear All Filters
        </button>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Active Filters:</h3>
          <div className="flex flex-wrap gap-2">
            {localFilters.types.map(type => (
              <span
                key={type}
                className="inline-flex items-center px-2 py-1 bg-pokemon-blue text-white text-xs rounded-full"
              >
                {type}
                <button
                  onClick={() => handleTypeToggle(type)}
                  className="ml-1 hover:text-gray-200"
                  aria-label={`Remove ${type} filter`}
                >
                  ×
                </button>
              </span>
            ))}
            {localFilters.rarities.map(rarity => (
              <span
                key={rarity}
                className="inline-flex items-center px-2 py-1 bg-pokemon-yellow text-gray-900 text-xs rounded-full"
              >
                {rarity}
                <button
                  onClick={() => handleRarityToggle(rarity)}
                  className="ml-1 hover:text-gray-600"
                  aria-label={`Remove ${rarity} filter`}
                >
                  ×
                </button>
              </span>
            ))}
            {localFilters.conditions.map(condition => (
              <span
                key={condition}
                className="inline-flex items-center px-2 py-1 bg-gray-200 text-gray-900 text-xs rounded-full"
              >
                {condition}
                <button
                  onClick={() => handleConditionToggle(condition)}
                  className="ml-1 hover:text-gray-600"
                  aria-label={`Remove ${condition} filter`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Type Filter - Touch-optimized */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-gray-700 mb-3">Pokémon Type</legend>
        <div className="space-y-1" role="group" aria-label="Pokémon type filters">
          {POKEMON_TYPES.map(type => (
            <label key={type} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded min-h-[44px]">
              <input
                type="checkbox"
                checked={localFilters.types.includes(type)}
                onChange={() => handleTypeToggle(type)}
                className="w-5 h-5 text-pokemon-blue border-gray-300 rounded focus:ring-pokemon-blue focus:ring-2"
              />
              <span className="ml-3 text-base text-gray-700">{type}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Rarity Filter - Touch-optimized */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-gray-700 mb-3">Rarity</legend>
        <div className="space-y-1" role="group" aria-label="Rarity filters">
          {RARITIES.map(rarity => (
            <label key={rarity} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded min-h-[44px]">
              <input
                type="checkbox"
                checked={localFilters.rarities.includes(rarity)}
                onChange={() => handleRarityToggle(rarity)}
                className="w-5 h-5 text-pokemon-blue border-gray-300 rounded focus:ring-pokemon-blue focus:ring-2"
              />
              <span className="ml-3 text-base text-gray-700">{rarity}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Condition Filter - Touch-optimized */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-gray-700 mb-3">Condition</legend>
        <div className="space-y-1" role="group" aria-label="Condition filters">
          {CONDITIONS.map(condition => (
            <label key={condition} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded min-h-[44px]">
              <input
                type="checkbox"
                checked={localFilters.conditions.includes(condition)}
                onChange={() => handleConditionToggle(condition)}
                className="w-5 h-5 text-pokemon-blue border-gray-300 rounded focus:ring-pokemon-blue focus:ring-2"
              />
              <span className="ml-3 text-base text-gray-700">{condition}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Price Range Filter - Touch-optimized */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-gray-700 mb-3">Price Range</legend>
        <div className="space-y-3">
          <div>
            <label htmlFor="price-min" className="block text-sm text-gray-600 mb-2">
              Min Price ($)
            </label>
            <input
              id="price-min"
              type="number"
              min="0"
              step="0.01"
              value={localFilters.priceRange.min}
              onChange={(e) => handlePriceChange('min', e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 min-h-[44px] text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pokemon-blue"
            />
          </div>
          <div>
            <label htmlFor="price-max" className="block text-sm text-gray-600 mb-2">
              Max Price ($)
            </label>
            <input
              id="price-max"
              type="number"
              min="0"
              step="0.01"
              value={localFilters.priceRange.max}
              onChange={(e) => handlePriceChange('max', e.target.value)}
              placeholder="1000.00"
              className="w-full px-4 py-3 min-h-[44px] text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pokemon-blue"
            />
          </div>
        </div>
      </fieldset>
    </aside>
    </>
  )
}
