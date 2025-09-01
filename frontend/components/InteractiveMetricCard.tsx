'use client'

import { useState } from 'react'
import { LucideIcon, TrendingUp, TrendingDown, X } from 'lucide-react'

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
}

interface InteractiveMetricCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  trend?: string
  trendDirection?: 'up' | 'down'
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red'
  suffix?: string
  reviews?: Review[]
  filterType?: 'all' | 'positive' | 'negative' | 'low_rating'
  onShowDetails?: (reviews: Review[], title: string) => void
}

const colorClasses = {
  blue: 'text-blue-600 bg-blue-100',
  green: 'text-green-600 bg-green-100',
  yellow: 'text-yellow-600 bg-yellow-100',
  purple: 'text-purple-600 bg-purple-100',
  red: 'text-red-600 bg-red-100'
}

export default function InteractiveMetricCard({
  title,
  value,
  icon: Icon,
  trend,
  trendDirection = 'up',
  color = 'blue',
  suffix,
  reviews = [],
  filterType = 'all',
  onShowDetails
}: InteractiveMetricCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const handleClick = () => {
    if (reviews.length > 0 && onShowDetails) {
      onShowDetails(reviews, title)
    }
  }

  const isClickable = reviews.length > 0 && onShowDetails

  return (
    <div 
      className={`metric-card transition-all duration-200 ${
        isClickable ? 'cursor-pointer hover:scale-105 hover:shadow-xl' : ''
      } ${isHovered && isClickable ? 'ring-2 ring-blue-300' : ''}`}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-2xl font-bold text-gray-900">
              {value}{suffix}
            </p>
            {trend && (
              <div className={`flex items-center text-sm ${
                trendDirection === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {trendDirection === 'up' ? (
                  <TrendingUp className="w-4 h-4 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 mr-1" />
                )}
                {trend}
              </div>
            )}
          </div>
          {isClickable && (
            <p className="text-xs text-blue-600 mt-1">
              Click to view {reviews.length} reviews →
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}
