'use client'

import { useState, useEffect } from 'react'
import { 
  Star, 
  TrendingUp, 
  MessageSquare,
  AlertTriangle
} from 'lucide-react'
import DashboardHeader from './DashboardHeader'
import InteractiveMetricCard from './InteractiveMetricCard'
import SentimentChart from './SentimentChart'
import AspectChart from './AspectChart'
import RecentReviews from './RecentReviews'
import TrendChart from './TrendChart'
import LowRatingAlerts from './LowRatingAlerts'
import ReviewDetailsModal from './ReviewDetailsModal'
import { collectReviews, getReviewStats, getAnalytics, getReviews } from '../utils/api'

interface DashboardClientProps {
  initialAnalytics: any
  initialReviews: any[]
}

export default function DashboardClient({ initialAnalytics, initialReviews }: DashboardClientProps) {
  const [analytics, setAnalytics] = useState(initialAnalytics)
  const [reviews, setReviews] = useState(initialReviews)
  const [collecting, setCollecting] = useState(false)
  const [reviewStats, setReviewStats] = useState<any>(null)
  const [modalData, setModalData] = useState<{
    isOpen: boolean
    reviews: any[]
    title: string
    filterType: 'all' | 'positive' | 'negative' | 'low_rating'
  }>({
    isOpen: false,
    reviews: [],
    title: '',
    filterType: 'all'
  })

  // Load review stats on component mount
  useEffect(() => {
    loadReviewStats()
  }, [])

  const loadReviewStats = async () => {
    try {
      const stats = await getReviewStats()
      setReviewStats(stats)
    } catch (error) {
      console.error('Error loading review stats:', error)
    }
  }

  const handleCollectReviews = async () => {
    try {
      setCollecting(true)
      const result = await collectReviews()
      
      if (result.success) {
        alert(`Successfully collected ${result.total_collected} new reviews!\n\nTotal available: ${result.total_available} Google reviews\nNote: ${result.note}`)
        
        // Reload ALL data after collection to refresh the dashboard
        try {
          const [newAnalytics, newReviews] = await Promise.all([
            getAnalytics(),
            getReviews()
          ])
          setAnalytics(newAnalytics)
          setReviews(newReviews)
          console.log('Dashboard data refreshed:', { analytics: newAnalytics, reviews: newReviews })
        } catch (refreshError) {
          console.error('Error refreshing dashboard data:', refreshError)
        }
        
        // Also reload review stats
        await loadReviewStats()
      } else {
        alert('Failed to collect reviews')
      }
    } catch (error) {
      console.error('Error collecting reviews:', error)
      alert('Failed to collect reviews')
    } finally {
      setCollecting(false)
    }
  }

  const handleExportPDF = () => {
    // TODO: Implement PDF export
    console.log('Exporting PDF...')
    alert('PDF export coming soon!')
  }

  // Filter reviews by different criteria
  const positiveReviews = reviews.filter(review => (review.sentiment_score || 0) > 0.3)
  const negativeReviews = reviews.filter(review => (review.sentiment_score || 0) < -0.3)
  const lowRatings = reviews.filter(review => review.rating <= 3.5)
  const lowRatingPercentage = reviews.length > 0 ? (lowRatings.length / reviews.length) * 100 : 0

  const handleShowDetails = (reviews: any[], title: string, filterType: 'all' | 'positive' | 'negative' | 'low_rating' = 'all') => {
    setModalData({
      isOpen: true,
      reviews,
      title,
      filterType
    })
  }

  const closeModal = () => {
    setModalData(prev => ({ ...prev, isOpen: false }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <DashboardHeader
        onCollectReviews={handleCollectReviews}
        onExportPDF={handleExportPDF}
        collecting={collecting}
      />
      <main className="container mx-auto px-4 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <InteractiveMetricCard
            title="Total Reviews"
            value={analytics?.total_reviews || 0}
            icon={MessageSquare}
            trend="+12%"
            trendDirection="up"
            color="blue"
            reviews={reviews}
            filterType="all"
            onShowDetails={(reviews) => handleShowDetails(reviews, "All Reviews", "all")}
          />
          <InteractiveMetricCard
            title="Average Rating"
            value={analytics?.avg_rating || 0}
            icon={Star}
            trend="+0.2"
            trendDirection="up"
            color="green"
            reviews={reviews}
            filterType="all"
            onShowDetails={(reviews) => handleShowDetails(reviews, "All Reviews", "all")}
          />
          <InteractiveMetricCard
            title="Sentiment Score"
            value={analytics?.avg_sentiment > 0 ? `+${analytics?.avg_sentiment}` : analytics?.avg_sentiment || 0}
            icon={TrendingUp}
            trend="+0.1"
            trendDirection="up"
            color="purple"
            reviews={reviews}
            filterType="all"
            onShowDetails={(reviews) => handleShowDetails(reviews, "All Reviews", "all")}
          />
          <InteractiveMetricCard
            title="Low Ratings"
            value={analytics?.low_rating_analysis?.count || 0}
            icon={AlertTriangle}
            trend={`${lowRatingPercentage.toFixed(1)}%`}
            trendDirection="down"
            color="red"
            reviews={lowRatings}
            filterType="low_rating"
            onShowDetails={(reviews) => handleShowDetails(reviews, "Low Rating Reviews (≤3.5)", "low_rating")}
          />
        </div>

        {/* Quick Action Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div 
            className="card cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
            onClick={() => handleShowDetails(positiveReviews, "Positive Reviews", "positive")}
          >
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Positive Reviews</h3>
              <p className="text-3xl font-bold text-green-600 mb-2">{positiveReviews.length}</p>
              <p className="text-sm text-gray-600">Click to view all positive feedback</p>
            </div>
          </div>
          
          <div 
            className="card cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
            onClick={() => handleShowDetails(negativeReviews, "Negative Reviews", "negative")}
          >
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Negative Reviews</h3>
              <p className="text-3xl font-bold text-red-600 mb-2">{negativeReviews.length}</p>
              <p className="text-sm text-gray-600">Click to view all issues & complaints</p>
            </div>
          </div>
        </div>

        {/* Google Reviews Status */}
        {reviewStats && reviewStats.success && (
          <div className="card mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-blue-900">Google Reviews Status</h3>
                <p className="text-blue-700">
                  Lava Lounge Houston has <span className="font-bold text-2xl">{reviewStats.total_google_reviews.toLocaleString()}</span> total Google reviews
                </p>
                <p className="text-sm text-blue-600 mt-1">
                  API provides access to {reviewStats.reviews_available_via_api} most recent reviews
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">{reviewStats.average_rating}/5</div>
                <div className="text-blue-600 text-sm">Google Rating</div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-100 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 <strong>Note:</strong> {reviewStats.note}
              </p>
            </div>
          </div>
        )}

        {/* Low Rating Alerts - High Priority Section */}
        <div className="mb-8">
          <LowRatingAlerts
            lowRatings={lowRatings}
            totalLowRatings={lowRatings.length}
            lowRatingPercentage={lowRatingPercentage}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sentiment Distribution</h3>
            <SentimentChart data={analytics?.sentiment_distribution} />
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Aspect Performance</h3>
            <AspectChart data={analytics?.top_aspects} />
          </div>
        </div>

        {/* Trends and Recent Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rating Trends</h3>
            <TrendChart data={reviews} />
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reviews</h3>
            <RecentReviews reviews={reviews.slice(0, 5)} />
          </div>
        </div>

        {/* Low Rating Analysis Details */}
        {analytics?.low_rating_analysis && analytics.low_rating_analysis.count > 0 && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Low Rating Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {analytics.low_rating_analysis.priority_breakdown.HIGH || 0}
                </div>
                <div className="text-sm text-red-700">High Priority</div>
                <div className="text-xs text-red-600">Immediate Action</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {analytics.low_rating_analysis.priority_breakdown.MEDIUM || 0}
                </div>
                <div className="text-sm text-yellow-700">Medium Priority</div>
                <div className="text-xs text-yellow-600">Address Soon</div>
              </div>
            </div>
            
            {analytics.low_rating_analysis.common_issues.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-3">Most Common Issues:</h4>
                <div className="flex flex-wrap gap-2">
                  {analytics.low_rating_analysis.common_issues.map((issue: string, index: number) => (
                    <span key={index} className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                      {issue}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Review Details Modal */}
      <ReviewDetailsModal
        isOpen={modalData.isOpen}
        onClose={closeModal}
        reviews={modalData.reviews}
        title={modalData.title}
        filterType={modalData.filterType}
      />
    </div>
  )
}
