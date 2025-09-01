# LavaLytics API Documentation

## Overview

The LavaLytics API provides endpoints for collecting restaurant reviews, analyzing sentiment, generating insights, and exporting reports. The API is built with FastAPI and follows RESTful principles.

## Base URL

```
Development: http://localhost:8000
Production: https://your-backend-domain.com
```

## Authentication

All API endpoints require authentication using JWT Bearer tokens.

```http
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Health Check

#### GET /health

Check the health status of the API.

**Response:**
```json
{
  "status": "healthy",
  "service": "LavaLytics API"
}
```

### Review Collection

#### POST /api/reviews/collect/google

Collect reviews from Google Places API for Lava Lounge Houston.

**Headers:**
```http
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully collected and analyzed 15 Google reviews",
  "data": [
    {
      "source": "google",
      "external_id": "1234567890",
      "author": "John Doe",
      "rating": 5.0,
      "text": "Amazing food and great service!",
      "date": "1640995200",
      "sentiment_score": 0.8,
      "aspect_tags": {
        "food": 0.9,
        "service": 0.8
      }
    }
  ]
}
```

#### POST /api/reviews/collect/yelp

Collect reviews from Yelp Fusion API for Lava Lounge Houston.

**Headers:**
```http
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully collected and analyzed 12 Yelp reviews",
  "data": [
    {
      "source": "yelp",
      "external_id": "yelp_review_123",
      "author": "Jane Smith",
      "rating": 4.0,
      "text": "Great atmosphere and cocktails!",
      "date": "2024-01-15T10:30:00Z",
      "sentiment_score": 0.7,
      "aspect_tags": {
        "ambiance": 0.8,
        "drinks": 0.9
      }
    }
  ]
}
```

#### POST /api/reviews/collect/all

Collect reviews from both Google Places and Yelp APIs.

**Headers:**
```http
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully collected and analyzed 27 total reviews",
  "data": [
    // Combined reviews from both sources
  ]
}
```

### Analytics

#### GET /api/analytics/dashboard

Get comprehensive dashboard analytics data.

**Headers:**
```http
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "total_reviews": 150,
    "avg_rating": 4.2,
    "sentiment_breakdown": {
      "positive": 120,
      "neutral": 20,
      "negative": 10
    },
    "top_aspects": {
      "food": 0.8,
      "service": 0.7,
      "ambiance": 0.9,
      "drinks": 0.85
    },
    "recent_reviews": [
      {
        "id": 1,
        "author": "Sarah M.",
        "rating": 5,
        "text": "Amazing cocktails and great atmosphere!",
        "source": "google",
        "date": "2024-01-15",
        "sentiment_score": 0.9
      }
    ],
    "weekly_trends": [
      {
        "date": "Mon",
        "value": 15
      }
    ],
    "monthly_trends": [
      {
        "date": "Jan",
        "value": 450
      }
    ]
  }
}
```

#### POST /api/analytics/summary

Generate AI-powered summary of reviews using GPT-4.

**Headers:**
```http
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "Review summary generated successfully",
  "data": {
    "summary": "85% of reviews praise the cocktails and ambiance, but 23% mention long wait times on weekends. Overall customer satisfaction is high with an average rating of 4.2/5. The most mentioned positive aspects are food quality and friendly staff."
  }
}
```

### Export

#### POST /api/export/pdf

Export analytics data as a PDF report.

**Headers:**
```http
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "PDF report generated successfully",
  "data": {
    "download_url": "/api/downloads/report.pdf"
  }
}
```

## Data Models

### Review

```json
{
  "id": 1,
  "user_id": 1,
  "source": "google",
  "external_id": "1234567890",
  "author": "John Doe",
  "rating": 5.0,
  "text": "Amazing food and great service!",
  "date": "2024-01-15T10:30:00Z",
  "sentiment_score": 0.8,
  "aspect_tags": {
    "food": 0.9,
    "service": 0.8,
    "ambiance": 0.7
  },
  "created_at": "2024-01-15T10:30:00Z"
}
```

### Sentiment Analysis

The API uses HuggingFace Transformers for sentiment analysis:

- **Score Range**: -1.0 to +1.0
- **Positive**: > 0.3
- **Neutral**: -0.3 to 0.3
- **Negative**: < -0.3

### Aspect Tags

Aspect-based sentiment analysis covers:

- **food**: Food quality, taste, presentation
- **drinks**: Beverages, cocktails, alcohol selection
- **service**: Staff friendliness, speed, attentiveness
- **ambiance**: Atmosphere, decor, music, lighting
- **cleanliness**: Hygiene, tidiness, maintenance
- **value**: Price, worth, cost-effectiveness

## Error Handling

### Error Response Format

```json
{
  "detail": "Error message description"
}
```

### Common HTTP Status Codes

- **200**: Success
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **500**: Internal Server Error

### Example Error Response

```json
{
  "detail": "Error collecting Google reviews: Invalid API key"
}
```

## Rate Limiting

- **Review Collection**: 10 requests per minute
- **Analytics**: 100 requests per minute
- **Export**: 5 requests per minute

## Pagination

For endpoints that return lists, pagination is supported:

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 150,
    "pages": 8
  }
}
```

## Webhooks

The API supports webhooks for real-time notifications:

### Webhook Events

- `review.collected`: New review collected
- `sentiment.analyzed`: Sentiment analysis completed
- `summary.generated`: AI summary generated
- `report.exported`: PDF report exported

### Webhook Payload

```json
{
  "event": "review.collected",
  "timestamp": "2024-01-15T10:30:00Z",
  "data": {
    "review_id": 123,
    "source": "google",
    "rating": 5
  }
}
```

## SDKs and Libraries

### Python

```python
import requests

headers = {
    'Authorization': 'Bearer your_token',
    'Content-Type': 'application/json'
}

response = requests.post(
    'http://localhost:8000/api/reviews/collect/all',
    headers=headers
)

data = response.json()
```

### JavaScript/Node.js

```javascript
const response = await fetch('http://localhost:8000/api/analytics/dashboard', {
  headers: {
    'Authorization': 'Bearer your_token'
  }
});

const data = await response.json();
```

### cURL

```bash
curl -X POST "http://localhost:8000/api/reviews/collect/google" \
  -H "Authorization: Bearer your_token" \
  -H "Content-Type: application/json"
```

## Testing

### Test Endpoints

- **Health Check**: `GET /health`
- **Mock Data**: All endpoints return mock data in development mode

### Postman Collection

Import the Postman collection from `docs/postman_collection.json` for easy API testing.

## Support

For API support and questions:
- Create an issue in the GitHub repository
- Check the API documentation
- Contact the development team
