'use client'

import { useState } from 'react'
import { X, Star, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

interface Review {
  id: number
  author: string
  rating: number
  text: string
  source: string
  date: string
  sentiment_score?: number
  key_issues?: string[]
  recommendations?: string[]
  aspect_tags?: { [key: string]: number }
}

interface ReviewDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  reviews: Review[]
  title: string
  filterType: 'all' | 'positive' | 'negative' | 'low_rating'
}

export default function ReviewDetailsModal({
  isOpen,
  onClose,
  reviews,
  title,
  filterType
}: ReviewDetailsModalProps) {
  if (!isOpen) return null

  const getSentimentIcon = (sentimentScore?: number) => {
    if (!sentimentScore) return null
    
    if (sentimentScore > 0.3) {
      return <TrendingUp className="w-4 h-4 text-green-600" />
    } else if (sentimentScore < -0.3) {
      return <TrendingDown className="w-4 h-4 text-red-600" />
    }
    return <Clock className="w-4 h-4 text-gray-600" />
  }

  const getSentimentColor = (sentimentScore?: number) => {
    if (!sentimentScore) return 'text-gray-600'
    
    if (sentimentScore > 0.3) return 'text-green-600'
    if (sentimentScore < -0.3) return 'text-red-600'
    return 'text-gray-600'
  }

  const getSentimentLabel = (sentimentScore?: number) => {
    if (!sentimentScore) return 'Neutral'
    
    if (sentimentScore > 0.3) return 'Positive'
    if (sentimentScore < -0.3) return 'Negative'
    return 'Neutral'
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    } catch {
      return 'Unknown date'
    }
  }

  const truncateText = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  // Calculate insights
  const totalReviews = reviews.length
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
  const positiveReviews = reviews.filter(r => (r.sentiment_score || 0) > 0.3)
  const negativeReviews = reviews.filter(r => (r.sentiment_score || 0) < -0.3)
  const lowRatingReviews = reviews.filter(r => r.rating <= 3.5)

  // Extract common themes
  const allIssues = reviews.flatMap(r => r.key_issues || [])
  const issueCounts: { [key: string]: number } = {}
  allIssues.forEach(issue => {
    issueCounts[issue] = (issueCounts[issue] || 0) + 1
  })
  const topIssues = Object.entries(issueCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([issue, count]) => ({ issue, count }))

  // Extract common positive feedback
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'delicious', 'friendly', 'fast', 'clean', 'love', 'best', 'wonderful', 'fantastic']
  const positiveFeedback: { [key: string]: number } = {}
  positiveReviews.forEach(review => {
    const text = review.text.toLowerCase()
    positiveWords.forEach(word => {
      if (text.includes(word)) {
        positiveFeedback[word] = (positiveFeedback[word] || 0) + 1
      }
    })
  })
  const topPositiveFeedback = Object.entries(positiveFeedback)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }))

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{title}</h2>
              <p className="text-blue-100">
                {totalReviews} reviews • Average Rating: {avgRating.toFixed(1)}/5
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Insights Summary */}
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{positiveReviews.length}</div>
              <div className="text-sm text-green-700">Positive Reviews</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{negativeReviews.length}</div>
              <div className="text-sm text-red-700">Negative Reviews</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{lowRatingReviews.length}</div>
              <div className="text-sm text-orange-700">Low Ratings (≤3.5)</div>
            </div>
          </div>

          {/* Top Issues */}
          {topIssues.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-3">🚨 Top Issues (Action Required)</h4>
              <div className="flex flex-wrap gap-2">
                {topIssues.map(({ issue, count }) => (
                  <span key={issue} className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                    {issue} ({count})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Top Positive Feedback */}
          {topPositiveFeedback.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-900 mb-3">🎉 What Customers Love</h4>
              <div className="flex flex-wrap gap-2">
                {topPositiveFeedback.map(({ word, count }) => (
                  <span key={word} className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                    {word} ({count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Reviews List */}
        <div className="p-6 overflow-y-auto max-h-96">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">All Reviews</h3>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {review.author.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{review.author}</p>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">{review.rating}/5</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getSentimentIcon(review.sentiment_score)}
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      getSentimentColor(review.sentiment_score) === 'text-green-600' ? 'bg-green-100 text-green-700' :
                      getSentimentColor(review.sentiment_score) === 'text-red-600' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {getSentimentLabel(review.sentiment_score)}
                    </span>
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                      {review.source}
                    </span>
                  </div>
                </div>

                <p className="text-gray-700 mb-3">{review.text}</p>

                {review.key_issues && review.key_issues.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Issues Identified:</p>
                    <div className="flex flex-wrap gap-2">
                      {review.key_issues.map((issue, idx) => (
                        <span key={idx} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                          {issue}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {review.recommendations && review.recommendations.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Recommendations:</p>
                    <div className="space-y-1">
                      {review.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 text-xs text-gray-500">
                  {formatDate(review.date)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
