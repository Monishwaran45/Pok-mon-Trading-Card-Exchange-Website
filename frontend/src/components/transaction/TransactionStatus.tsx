import { useEffect, useState } from 'react'

interface Transaction {
  id: string
  buyerId: string
  sellerId: string
  amount: number
  status: 'PENDING' | 'COMPLETED' | 'DISPUTED' | 'REFUNDED'
  paymentMethod: string
  createdAt: string
  completedAt?: string
  listing: {
    id: string
    title: string
    card?: {
      name: string
      imageUrl: string
    }
  }
  buyer: {
    id: string
    username: string
    profilePicture?: string
    isVerified: boolean
  }
  seller: {
    id: string
    username: string
    profilePicture?: string
    isVerified: boolean
  }
}

interface TransactionStatusProps {
  transactionId: string
  currentUserId?: string // Reserved for future use
}

export function TransactionStatus({
  transactionId,
  currentUserId: _currentUserId,
}: TransactionStatusProps) {
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDisputing, setIsDisputing] = useState(false)
  const [disputeReason, setDisputeReason] = useState('')

  useEffect(() => {
    fetchTransaction()
  }, [transactionId])

  const fetchTransaction = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch(`/api/transactions/${transactionId}`, {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Failed to load transaction')
      }

      const data = await response.json()
      setTransaction(data.transaction)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load transaction')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInitiateDispute = async () => {
    if (!disputeReason.trim()) {
      alert('Please provide a reason for the dispute')
      return
    }

    if (!confirm('Are you sure you want to initiate a dispute?')) {
      return
    }

    try {
      const response = await fetch(`/api/transactions/${transactionId}/dispute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ reason: disputeReason }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Failed to initiate dispute')
      }

      alert('Dispute initiated successfully')
      setIsDisputing(false)
      setDisputeReason('')
      await fetchTransaction()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to initiate dispute')
    }
  }

  const getStatusInfo = (status: Transaction['status']) => {
    const statusConfig = {
      PENDING: {
        color: 'yellow',
        icon: (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
              clipRule="evenodd"
            />
          </svg>
        ),
        text: 'Payment Pending',
        description: 'Waiting for payment to be processed',
      },
      COMPLETED: {
        color: 'green',
        icon: (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        ),
        text: 'Transaction Complete',
        description: 'Payment has been processed successfully',
      },
      DISPUTED: {
        color: 'red',
        icon: (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        ),
        text: 'Disputed',
        description: 'This transaction is under review',
      },
      REFUNDED: {
        color: 'gray',
        icon: (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
              clipRule="evenodd"
            />
          </svg>
        ),
        text: 'Refunded',
        description: 'Payment has been refunded',
      },
    }

    return statusConfig[status]
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !transaction) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-600">{error || 'Transaction not found'}</p>
      </div>
    )
  }

  const statusInfo = getStatusInfo(transaction.status)

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Status Header */}
      <div className={`bg-${statusInfo.color}-50 border-b border-${statusInfo.color}-200 p-6`}>
        <div className="flex items-center gap-3">
          <div className={`text-${statusInfo.color}-600`}>{statusInfo.icon}</div>
          <div>
            <h2 className={`text-xl font-bold text-${statusInfo.color}-900`}>
              {statusInfo.text}
            </h2>
            <p className={`text-sm text-${statusInfo.color}-700 mt-1`}>
              {statusInfo.description}
            </p>
          </div>
        </div>
      </div>

      {/* Transaction Details */}
      <div className="p-6">
        {/* Card Info */}
        {transaction.listing.card && (
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg mb-6">
            <img
              src={transaction.listing.card.imageUrl}
              alt={transaction.listing.card.name}
              className="w-20 h-28 object-cover rounded"
            />
            <div>
              <h3 className="font-semibold text-gray-900">
                {transaction.listing.title}
              </h3>
              <p className="text-2xl font-bold text-blue-600 mt-2">
                ${transaction.amount.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* Parties */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-500 mb-2">Buyer</p>
            <div className="flex items-center gap-2">
              {transaction.buyer.profilePicture ? (
                <img
                  src={transaction.buyer.profilePicture}
                  alt={transaction.buyer.username}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-300" />
              )}
              <span className="font-medium text-gray-900">
                {transaction.buyer.username}
              </span>
              {transaction.buyer.isVerified && (
                <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-500 mb-2">Seller</p>
            <div className="flex items-center gap-2">
              {transaction.seller.profilePicture ? (
                <img
                  src={transaction.seller.profilePicture}
                  alt={transaction.seller.username}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-300" />
              )}
              <span className="font-medium text-gray-900">
                {transaction.seller.username}
              </span>
              {transaction.seller.isVerified && (
                <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Transaction Info */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Transaction ID:</span>
            <span className="font-mono text-gray-900">{transaction.id.substring(0, 8)}...</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Payment Method:</span>
            <span className="text-gray-900 capitalize">
              {transaction.paymentMethod.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Created:</span>
            <span className="text-gray-900">
              {new Date(transaction.createdAt).toLocaleString()}
            </span>
          </div>
          {transaction.completedAt && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Completed:</span>
              <span className="text-gray-900">
                {new Date(transaction.completedAt).toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {/* Dispute Section */}
        {transaction.status === 'COMPLETED' && !isDisputing && (
          <button
            onClick={() => setIsDisputing(true)}
            className="w-full px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
          >
            Report an Issue
          </button>
        )}

        {isDisputing && (
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Report an Issue</h3>
            <textarea
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-3"
              placeholder="Please describe the issue with this transaction..."
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setIsDisputing(false)
                  setDisputeReason('')
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleInitiateDispute}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Submit Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
