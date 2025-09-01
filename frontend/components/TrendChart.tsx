'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

interface Review {
  date: string
  rating: number
  text: string
  author: string
}

interface TrendChartProps {
  data?: Review[]
}

export default function TrendChart({ data }: TrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        No review data available
      </div>
    )
  }

  // Process review data to show rating trends over time
  const processReviewData = (reviews: Review[]) => {
    // Group reviews by date and calculate average rating
    const dateGroups: { [key: string]: number[] } = {}
    
    reviews.forEach(review => {
      const date = new Date(review.date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })
      
      if (!dateGroups[date]) {
        dateGroups[date] = []
      }
      dateGroups[date].push(review.rating)
    })

    // Calculate average rating for each date
    const chartData = Object.entries(dateGroups).map(([date, ratings]) => ({
      date,
      avgRating: ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length,
      reviewCount: ratings.length
    }))

    // Sort by date
    return chartData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  const chartData = processReviewData(data)

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-sm text-blue-600">
            Avg Rating: {data.avgRating.toFixed(1)}/5
          </p>
          <p className="text-sm text-gray-600">
            Reviews: {data.reviewCount}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="date" 
            stroke="#6B7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#6B7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            domain={[0, 5]}
            tickFormatter={(value) => `${value}/5`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="avgRating" 
            stroke="#3B82F6" 
            fill="#3B82F6" 
            fillOpacity={0.1}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
