'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface AspectChartProps {
  data?: {
    [key: string]: number
  }
}

export default function AspectChart({ data }: AspectChartProps) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        No aspect data available
      </div>
    )
  }

  // Convert data to chart format and sort by score
  const chartData = Object.entries(data)
    .map(([aspect, score]) => ({
      aspect: aspect.charAt(0).toUpperCase() + aspect.slice(1),
      score: Math.round(score * 100) / 100
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6) // Show top 6 aspects

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const score = payload[0].value
      let sentiment = 'Neutral'
      let color = 'text-gray-600'
      
      if (score > 0.3) {
        sentiment = 'Positive'
        color = 'text-green-600'
      } else if (score < -0.3) {
        sentiment = 'Negative'
        color = 'text-red-600'
      }
      
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className={`text-sm ${color}`}>
            Score: {score} ({sentiment})
          </p>
        </div>
      )
    }
    return null
  }

  const getBarColor = (score: number) => {
    if (score > 0.3) return '#10B981' // Green for positive
    if (score < -0.3) return '#EF4444' // Red for negative
    return '#6B7280' // Gray for neutral
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="aspect" 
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
            domain={[-1, 1]}
            tickFormatter={(value) => value.toFixed(1)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="score" 
            fill="#3B82F6"
            radius={[4, 4, 0, 0] as const}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
