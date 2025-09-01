'use client'

import { Star, MessageSquare, ThumbsUp, ThumbsDown } from 'lucide-react'

interface Review {
  id: number
  author: string
  rating: number
  text: string
  source: string
  date: string
  sentiment_score?: number
}

interface RecentReviewsProps {
  reviews: Review[]
}

export default function RecentReviews({ reviews }: RecentReviewsProps) {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p>No recent reviews</p>
        </div>
      </div>
    )
  }

  const getSentimentIcon = (sentimentScore?: number) => {
    if (!sentimentScore) return null
    
    if (sentimentScore > 0.3) {
      return <ThumbsUp className="w-4 h-4 text-green-600" />
    } else if (sentimentScore < -0.3) {
      return <ThumbsDown className="w-4 h-4 text-red-600" />
    }
    return null
  }

  const getSentimentColor = (sentimentScore?: number) => {
    if (!sentimentScore) return 'text-gray-600'
    
    if (sentimentScore > 0.3) return 'text-green-600'
    if (sentimentScore < -0.3) return 'text-red-600'
    return 'text-gray-600'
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

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  return (
    <div className="space-y-4 max-h-64 overflow-y-auto">
      {reviews.slice(0, 5).map((review) => (
        <div key={review.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-start justify-between mb-2">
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
              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                {review.source}
              </span>
            </div>
          </div>
          
          <p className={`text-sm mb-2 ${getSentimentColor(review.sentiment_score)}`}>
            {truncateText(review.text)}
          </p>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{formatDate(review.date)}</span>
            {review.sentiment_score && (
              <span className={`px-2 py-1 rounded-full text-xs ${
                review.sentiment_score > 0.3 
                  ? 'bg-green-100 text-green-700'
                  : review.sentiment_score < -0.3
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {review.sentiment_score > 0.3 ? 'Positive' : 
                 review.sentiment_score < -0.3 ? 'Negative' : 'Neutral'}
              </span>
            )}
          </div>
        </div>
      ))}
      
      {reviews.length > 5 && (
        <div className="text-center pt-2">
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all {reviews.length} reviews
          </button>
        </div>
      )}
    </div>
  )
}
