import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ListingForm } from '../components/cards'

export default function SellPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)

  const handleSubmit = async (data: any) => {
    try {
      // API call would go here
      console.log('Creating listing:', data)
      setShowSuccess(true)
      setTimeout(() => {
        navigate('/browse')
      }, 2000)
    } catch (error) {
      console.error('Failed to create listing:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sell Your Card</h1>
          <p className="text-gray-600 mt-2">
            List your Pokémon card for sale or trade with collectors worldwide
          </p>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-green-800 font-medium">
                Listing created successfully! Redirecting...
              </p>
            </div>
          </div>
        )}

        {/* Listing Form */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <ListingForm onSubmit={handleSubmit} />
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-4">💡 Selling Tips</h2>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 mt-1">•</span>
              <span>Take clear, well-lit photos of your card from multiple angles</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 mt-1">•</span>
              <span>Be honest about the card's condition to build trust</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 mt-1">•</span>
              <span>Research similar listings to price competitively</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 mt-1">•</span>
              <span>Respond quickly to offers and messages</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 mt-1">•</span>
              <span>Ship promptly and use protective packaging</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
