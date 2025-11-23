import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardCondition } from '../../types'

const listingSchema = z.object({
  cardId: z.string().min(1, 'Please select a card'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title must be less than 100 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000, 'Description must be less than 1000 characters'),
  condition: z.nativeEnum(CardCondition, { errorMap: () => ({ message: 'Please select a condition' }) }),
  price: z.number().min(0, 'Price must be positive').optional(),
  isTradeOnly: z.boolean(),
})

type ListingFormData = z.infer<typeof listingSchema>

interface ListingFormProps {
  onSubmit: (data: ListingFormData & { images: File[] }) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const conditionOptions = [
  { value: CardCondition.MINT, label: 'Mint' },
  { value: CardCondition.NEAR_MINT, label: 'Near Mint' },
  { value: CardCondition.EXCELLENT, label: 'Excellent' },
  { value: CardCondition.GOOD, label: 'Good' },
  { value: CardCondition.PLAYED, label: 'Played' },
  { value: CardCondition.POOR, label: 'Poor' },
]

export default function ListingForm({ onSubmit, onCancel, isLoading = false }: ListingFormProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Card[]>([])
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const searchRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      isTradeOnly: false,
    },
  })

  const isTradeOnly = watch('isTradeOnly')

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Search for cards with debounce
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([])
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        // TODO: Replace with actual API call
        // const response = await fetch(`/api/cards/search?q=${encodeURIComponent(searchQuery)}`)
        // const data = await response.json()
        // setSearchResults(data)
        
        // Mock data for now
        const mockCards: Card[] = [
          {
            id: '1',
            name: 'Charizard',
            set: 'Base Set',
            cardNumber: '4',
            rarity: 'Holo Rare',
            type: ['Fire'],
            imageUrl: 'https://images.pokemontcg.io/base1/4_hires.png',
            releaseYear: 1999,
          },
          {
            id: '2',
            name: 'Pikachu',
            set: 'Base Set',
            cardNumber: '58',
            rarity: 'Common',
            type: ['Electric'],
            imageUrl: 'https://images.pokemontcg.io/base1/58_hires.png',
            releaseYear: 1999,
          },
        ]
        setSearchResults(mockCards.filter(card => 
          card.name.toLowerCase().includes(searchQuery.toLowerCase())
        ))
      } catch (error) {
        console.error('Error searching cards:', error)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleCardSelect = (card: Card) => {
    setSelectedCard(card)
    setSearchQuery(card.name)
    setShowDropdown(false)
    setValue('cardId', card.id)
    
    // Auto-populate title
    if (!watch('title')) {
      setValue('title', `${card.name} - ${card.set}`)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/')
      const isValidSize = file.size <= 5 * 1024 * 1024 // 5MB
      return isValidType && isValidSize
    })

    if (validFiles.length !== files.length) {
      alert('Some files were rejected. Please ensure all images are valid image files under 5MB.')
    }

    // Limit to 5 images
    const newImages = [...images, ...validFiles].slice(0, 5)
    setImages(newImages)

    // Create previews
    const newPreviews = newImages.map(file => URL.createObjectURL(file))
    
    // Revoke old preview URLs
    imagePreviews.forEach(url => URL.revokeObjectURL(url))
    setImagePreviews(newPreviews)
  }

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    setImages(newImages)

    URL.revokeObjectURL(imagePreviews[index])
    const newPreviews = imagePreviews.filter((_, i) => i !== index)
    setImagePreviews(newPreviews)
  }

  const onFormSubmit = async (data: ListingFormData) => {
    if (images.length === 0) {
      alert('Please upload at least one image')
      return
    }

    await onSubmit({ ...data, images })
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Card Selection with Autocomplete */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Card <span className="text-red-500">*</span>
        </label>
        <div ref={searchRef} className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setShowDropdown(true)
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search for a Pokémon card..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          {/* Selected Card Preview */}
          {selectedCard && (
            <div className="mt-2 flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <img
                src={selectedCard.imageUrl}
                alt={selectedCard.name}
                className="w-16 h-16 object-cover rounded"
              />
              <div>
                <p className="font-semibold text-gray-900">{selectedCard.name}</p>
                <p className="text-sm text-gray-600">{selectedCard.set} • {selectedCard.rarity}</p>
              </div>
            </div>
          )}

          {/* Dropdown */}
          {showDropdown && searchQuery.length >= 2 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {isSearching ? (
                <div className="p-4 text-center text-gray-500">Searching...</div>
              ) : searchResults.length > 0 ? (
                searchResults.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleCardSelect(card)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left"
                  >
                    <img
                      src={card.imageUrl}
                      alt={card.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{card.name}</p>
                      <p className="text-sm text-gray-600">{card.set} • {card.rarity}</p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">No cards found</div>
              )}
            </div>
          )}
        </div>
        {errors.cardId && <p className="mt-1 text-sm text-red-600">{errors.cardId.message}</p>}
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Listing Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          {...register('title')}
          placeholder="e.g., Charizard - Base Set - Mint Condition"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register('description')}
          rows={4}
          placeholder="Describe the card's condition, any notable features, etc."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
        {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
      </div>

      {/* Condition */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Condition <span className="text-red-500">*</span>
        </label>
        <select
          {...register('condition')}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select condition</option>
          {conditionOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.condition && <p className="mt-1 text-sm text-red-600">{errors.condition.message}</p>}
      </div>

      {/* Trade Only Toggle */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="isTradeOnly"
          {...register('isTradeOnly')}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="isTradeOnly" className="text-sm font-medium text-gray-700">
          Trade Only (no cash sale)
        </label>
      </div>

      {/* Price */}
      {!isTradeOnly && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price (USD) <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
            <input
              type="number"
              step="0.01"
              {...register('price', { valueAsNumber: true })}
              placeholder="0.00"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
        </div>
      )}

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Card Images <span className="text-red-500">*</span> (Max 5, up to 5MB each)
        </label>
        
        {/* Image Previews */}
        {imagePreviews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-4">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative group">
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Upload Button */}
        {images.length < 5 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors"
          >
            <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <p className="text-gray-600">Click to upload images</p>
            <p className="text-sm text-gray-500 mt-1">PNG, JPG up to 5MB</p>
          </button>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className="hidden"
        />
      </div>

      {/* Form Actions */}
      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
        >
          {isLoading ? 'Creating...' : 'Create Listing'}
        </button>
      </div>
    </form>
  )
}
