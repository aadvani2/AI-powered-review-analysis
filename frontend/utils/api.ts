// API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// API functions
export async function getAnalytics() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analytics`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching analytics:', error)
    // Return mock data as fallback
    return getMockAnalytics()
  }
}

export async function getReviews() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reviews`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching reviews:', error)
    // Return mock data as fallback
    return getMockReviews()
  }
}

export async function collectReviews() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/collect-reviews`, {
      method: 'POST'
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error collecting reviews:', error)
    return { success: false, message: 'Failed to collect reviews', error: error.message }
  }
}

export async function getGoogleReviews() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reviews/google`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching Google reviews:', error)
    return { success: false, message: 'Failed to fetch Google reviews', error: error.message }
  }
}

export async function getPlaceDetails() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/place-details`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching place details:', error)
    return { success: false, message: 'Failed to fetch place details', error: error.message }
  }
}

export async function getReviewSummary() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/summary`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching review summary:', error)
    return { summary: 'Failed to generate summary' }
  }
}

export async function getReviewStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reviews/stats`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching review stats:', error)
    return { 
      success: false, 
      message: 'Failed to fetch review stats',
      total_google_reviews: 0
    }
  }
}

// Mock data for development/fallback
function getMockReviews() {
  return [
    {
      id: 1,
      source: "Google",
      author: "Sarah Johnson",
      rating: 2,
      text: "The food was cold and the service was extremely slow. Waited 45 minutes for our order and when it finally came, it was barely warm. The staff seemed overwhelmed and ignored us most of the time.",
      date: "2024-01-15T10:30:00Z",
      sentiment_score: -0.8,
      aspect_tags: {
        "food": -0.7,
        "service": -0.9,
        "wait_time": -0.8
      },
      is_low_rating: true,
      priority_level: "HIGH",
      key_issues: ["Food quality issues", "Long wait times", "Poor service attitude"],
      recommendations: ["Immediate attention required", "Consider customer outreach", "Review operational procedures"]
    },
    {
      id: 2,
      source: "Google",
      author: "Mike Chen",
      rating: 3,
      text: "Decent food but overpriced for what you get. The ambiance is nice but the portions are small. Service was okay but nothing special.",
      date: "2024-01-14T19:15:00Z",
      sentiment_score: -0.3,
      aspect_tags: {
        "food": 0.2,
        "value": -0.6,
        "portion_size": -0.5,
        "ambiance": 0.4,
        "service": 0.1
      },
      is_low_rating: true,
      priority_level: "MEDIUM",
      key_issues: ["Pricing concerns", "Small portions"],
      recommendations: ["Address specific issues mentioned", "Improve staff training", "Monitor service quality"]
    },
    {
      id: 3,
      source: "Google",
      author: "Emily Rodriguez",
      rating: 3.5,
      text: "The cocktails were good but the food was just average. Service was friendly but slow. Nice atmosphere though.",
      date: "2024-01-13T21:00:00Z",
      sentiment_score: 0.1,
      aspect_tags: {
        "drinks": 0.6,
        "food": 0.0,
        "service": 0.3,
        "ambiance": 0.5
      },
      is_low_rating: true,
      priority_level: "LOW",
      key_issues: ["Food quality issues", "Slow service"],
      recommendations: ["Minor improvements needed", "Focus on consistency"]
    },
    {
      id: 4,
      source: "Google",
      author: "David Kim",
      rating: 4,
      text: "Great food and excellent service! The staff was very attentive and the atmosphere was perfect for a date night.",
      date: "2024-01-12T20:30:00Z",
      sentiment_score: 0.8,
      aspect_tags: {
        "food": 0.8,
        "service": 0.9,
        "ambiance": 0.7
      },
      is_low_rating: false,
      priority_level: "NORMAL"
    },
    {
      id: 5,
      source: "Google",
      author: "Lisa Thompson",
      rating: 5,
      text: "Absolutely amazing experience! The food was delicious, service was impeccable, and the ambiance was perfect. Will definitely come back!",
      date: "2024-01-11T18:45:00Z",
      sentiment_score: 0.9,
      aspect_tags: {
        "food": 0.9,
        "service": 0.9,
        "ambiance": 0.8
      },
      is_low_rating: false,
      priority_level: "NORMAL"
    },
    {
      id: 6,
      source: "Google",
      author: "Robert Wilson",
      rating: 1,
      text: "Terrible experience. Food was burnt, staff was rude, and the place was dirty. Never coming back. Complete waste of money.",
      date: "2024-01-10T19:20:00Z",
      sentiment_score: -0.9,
      aspect_tags: {
        "food": -0.9,
        "service": -0.9,
        "cleanliness": -0.8,
        "value": -0.7
      },
      is_low_rating: true,
      priority_level: "HIGH",
      key_issues: ["Food quality issues", "Poor service attitude", "Cleanliness problems", "Pricing concerns"],
      recommendations: ["Immediate attention required", "Consider customer outreach", "Review operational procedures"]
    },
    {
      id: 7,
      source: "Google",
      author: "Jennifer Lee",
      rating: 4.5,
      text: "Really enjoyed our meal here. The food was fresh and flavorful, service was prompt, and the restaurant had a nice vibe.",
      date: "2024-01-09T20:15:00Z",
      sentiment_score: 0.7,
      aspect_tags: {
        "food": 0.8,
        "service": 0.6,
        "ambiance": 0.5
      },
      is_low_rating: false,
      priority_level: "NORMAL"
    },
    {
      id: 8,
      source: "Google",
      author: "Thomas Brown",
      rating: 3,
      text: "Food was okay but nothing special. The place was crowded and noisy. Service was slow due to being understaffed.",
      date: "2024-01-08T21:30:00Z",
      sentiment_score: -0.4,
      aspect_tags: {
        "food": 0.1,
        "ambiance": -0.6,
        "service": -0.5
      },
      is_low_rating: true,
      priority_level: "MEDIUM",
      key_issues: ["Ambiance issues", "Slow service"],
      recommendations: ["Address specific issues mentioned", "Improve staff training", "Monitor service quality"]
    }
  ]
}

function getMockAnalytics() {
  return {
    total_reviews: 8,
    avg_rating: 3.25,
    sentiment_distribution: {
      positive: 3,
      neutral: 0,
      negative: 5
    },
    top_aspects: {
      "food": -0.1,
      "service": -0.2,
      "ambiance": 0.1,
      "drinks": 0.6,
      "cleanliness": -0.8,
      "value": -0.65,
      "wait_time": -0.8,
      "portion_size": -0.5
    },
    avg_sentiment: -0.2,
    low_rating_analysis: {
      count: 5,
      percentage: 62.5,
      priority_breakdown: {
        "HIGH": 2,
        "MEDIUM": 2,
        "LOW": 1
      },
      common_issues: [
        "Food quality issues",
        "Slow service",
        "Poor service attitude",
        "Long wait times",
        "Cleanliness problems"
      ]
    }
  }
}

// Legacy function for backward compatibility
export async function fetchDashboardData() {
  return {
    analytics: await getAnalytics(),
    recent_reviews: await getReviews()
  }
}
