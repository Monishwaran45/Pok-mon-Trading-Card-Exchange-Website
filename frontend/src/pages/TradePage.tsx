import { useState } from 'react'
import { TradeOffersList } from '../components/trade'

export default function TradePage() {
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received')

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Trade Offers</h1>
          <p className="text-gray-600 mt-2">
            Manage your incoming and outgoing trade offers
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-pokemon-blue">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pending Offers</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">3</p>
              </div>
              <div className="bg-blue-100 rounded-full p-3">
                <svg className="w-8 h-8 text-pokemon-blue" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path
                    fillRule="evenodd"
                    d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Accepted</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">12</p>
              </div>
              <div className="bg-green-100 rounded-full p-3">
                <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-pokemon-red">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Trades</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">28</p>
              </div>
              <div className="bg-red-100 rounded-full p-3">
                <svg className="w-8 h-8 text-pokemon-red" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 5a1 1 0 100 2h5.586l-1.293 1.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L13.586 5H8zM12 15a1 1 0 100-2H6.414l1.293-1.293a1 1 0 10-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L6.414 15H12z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('received')}
                className={`flex-1 py-4 px-6 text-center font-medium transition ${
                  activeTab === 'received'
                    ? 'bg-pokemon-blue text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Received Offers
              </button>
              <button
                onClick={() => setActiveTab('sent')}
                className={`flex-1 py-4 px-6 text-center font-medium transition ${
                  activeTab === 'sent'
                    ? 'bg-pokemon-blue text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Sent Offers
              </button>
            </nav>
          </div>

          <div className="p-6">
            <TradeOffersList type={activeTab} />
          </div>
        </div>

        {/* Trade Tips */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-yellow-900 mb-4">🤝 Trading Best Practices</h2>
          <div className="grid md:grid-cols-2 gap-4 text-yellow-800">
            <div>
              <h3 className="font-medium mb-2">Before Trading:</h3>
              <ul className="space-y-1 text-sm">
                <li>• Check the trader's rating and reviews</li>
                <li>• Verify card authenticity and condition</li>
                <li>• Agree on shipping methods</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium mb-2">During Trading:</h3>
              <ul className="space-y-1 text-sm">
                <li>• Communicate clearly and promptly</li>
                <li>• Use tracking for valuable cards</li>
                <li>• Keep records of all agreements</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
