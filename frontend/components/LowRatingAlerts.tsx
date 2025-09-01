'use client'

import { AlertTriangle, Clock, User, MessageSquare, TrendingDown } from 'lucide-react'

interface LowRatingAlert {
  rating: number
  author: string
  text: string
  priority_level: string
  key_issues: string[]
  recommendations: string[]
  source: string
  date: string
}

interface LowRatingAlertsProps {
  lowRatings: LowRatingAlert[]
  totalLowRatings: number
  lowRatingPercentage: number
}

export default function LowRatingAlerts({ 
  lowRatings, 
  totalLowRatings, 
  lowRatingPercentage 
}: LowRatingAlertsProps) {
  if (totalLowRatings === 0) {
    return (
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Low Rating Alerts</h3>
        </div>
        <p className="text-green-600 font-medium">🎉 No low ratings detected!</p>
        <p className="text-sm text-gray-600 mt-1">All reviews are above 3.5 stars.</p>
      </div>
    )
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'LOW':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return '🚨'
      case 'MEDIUM':
        return '⚠️'
      case 'LOW':
        return '📝'
      default:
        return 'ℹ️'
    }
  }

  return (
    <div className="card">
      <div className="flex items-center space-x-2 mb-4">
        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Low Rating Alerts</h3>
        <span className="px-2 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">
          {totalLowRatings} reviews
        </span>
      </div>

      <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-red-800 font-medium">
              {lowRatingPercentage}% of reviews are 3.5 stars or below
            </p>
            <p className="text-red-600 text-sm">
              Immediate attention recommended for customer satisfaction
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-red-600">{totalLowRatings}</p>
            <p className="text-red-600 text-sm">Low ratings</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {lowRatings.slice(0, 5).map((review, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{getPriorityIcon(review.priority_level)}</span>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(review.priority_level)}`}>
                      {review.priority_level} PRIORITY
                    </span>
                    <span className="text-sm text-gray-500">{review.source}</span>
                  </div>
                  <p className="font-medium text-gray-900">{review.author}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-red-600">{review.rating}/5</div>
                <div className="text-xs text-gray-500">
                  {new Date(review.date).toLocaleDateString()}
                </div>
              </div>
            </div>

            <p className="text-gray-700 mb-3 italic">"{review.text}"</p>

            {review.key_issues && review.key_issues.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Key Issues:</p>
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
          </div>
        ))}

        {lowRatings.length > 5 && (
          <div className="text-center pt-2">
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              View all {lowRatings.length} low rating reviews
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Action Items:</h4>
        <ul className="space-y-1 text-sm text-blue-800">
          <li>• Review and address all HIGH priority issues immediately</li>
          <li>• Contact customers with MEDIUM priority ratings for feedback</li>
          <li>• Implement improvements based on common issues identified</li>
          <li>• Monitor trends to prevent future low ratings</li>
        </ul>
      </div>
    </div>
  )
}
