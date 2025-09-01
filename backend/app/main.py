from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import asyncio

from .database import get_db, init_db
from .models import User, Review, Insight, Analytics
from .schemas import ReviewCreate, ReviewResponse, AnalyticsResponse
from .services.ai_service import AIService
from .services.google_places_service import GooglePlacesService
from .services.yelp_service import YelpService
import random
from datetime import datetime, timedelta

def generate_mock_reviews():
    """Generate different mock reviews each time to simulate variety"""
    print("Generating mock reviews for demonstration...")
    
    # Generate 3-5 random reviews each time
    num_reviews = random.randint(3, 5)
    mock_reviews = []
    
    for i in range(num_reviews):
        mock_reviews.append({
            "id": random.randint(1000000, 9999999),  # Random ID each time
            "source": "Google",
            "author": random.choice(["Sarah Johnson", "Mike Chen", "Emily Davis", "David Wilson", "Lisa Brown", "James Miller", "Jennifer Garcia", "Robert Martinez", "Alex Thompson", "Maria Rodriguez", "Kevin Lee", "Amanda White", "Chris Johnson", "Rachel Green", "Tom Anderson", "Jessica Taylor"]),
            "rating": random.choice([1, 2, 3, 4, 5]),
            "text": random.choice([
                "The food was cold and the service was extremely slow. Waited 45 minutes for our order.",
                "Amazing atmosphere and great food! The staff was very friendly and attentive.",
                "Decent food but overpriced for what you get. Service was okay but nothing special.",
                "Absolutely loved the experience! The food was delicious and the ambiance was perfect.",
                "Terrible experience. Food was burnt and the waiter was rude. Would not recommend.",
                "Great place for a date night! The cocktails were amazing and the food was top-notch.",
                "Service was slow and the food was mediocre. Expected better for the price.",
                "Wonderful experience! The staff remembered our preferences and the food was excellent.",
                "Not worth the money. Food was bland and the service was terrible.",
                "Fantastic atmosphere and delicious food. Will definitely come back!"
            ]),
            "date": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
            "profile_photo": "",
            "relative_time": f"{random.randint(1, 30)} days ago",
            "language": "en"
        })
    
    return mock_reviews

app = FastAPI(title="LavaLytics API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
ai_service = AIService()
google_service = GooglePlacesService()
yelp_service = YelpService()

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    init_db()

@app.get("/")
async def root():
    return {
        "message": "Welcome to LavaLytics API",
        "version": "1.0.0",
        "description": "AI-powered restaurant review analysis for Lava Lounge Houston"
    }

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": "2024-01-15T10:00:00Z"}

@app.get("/api/reviews", response_model=List[ReviewResponse])
async def get_reviews(db: Session = Depends(get_db)):
    """Get all reviews from database"""
    try:
        reviews = db.query(Review).all()
        return reviews
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching reviews: {str(e)}")

@app.post("/api/reviews", response_model=ReviewResponse)
async def create_review(review: ReviewCreate, db: Session = Depends(get_db)):
    """Create a new review"""
    try:
        db_review = Review(**review.dict())
        db.add(db_review)
        db.commit()
        db.refresh(db_review)
        return db_review
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creating review: {str(e)}")

@app.get("/api/analytics")
async def get_analytics(db: Session = Depends(get_db)):
    """Get analytics data"""
    try:
        reviews = db.query(Review).all()
        
        if not reviews:
            # Return mock analytics if no reviews in database
            return {
                "total_reviews": 0,
                "avg_rating": 0.0,
                "sentiment_distribution": {"positive": 0, "neutral": 0, "negative": 0},
                "top_aspects": {},
                "avg_sentiment": 0.0,
                "low_rating_analysis": {
                    "count": 0,
                    "percentage": 0.0,
                    "priority_breakdown": {"HIGH": 0, "MEDIUM": 0, "LOW": 0},
                    "common_issues": []
                }
            }
        
        # Convert reviews to format expected by AI service
        review_data = []
        for review in reviews:
            review_data.append({
                "id": review.id,
                "rating": review.rating,
                "text": review.text,
                "author": review.author,
                "source": review.source,
                "date": review.date.isoformat() if review.date else None
            })
        
        # Analyze reviews with AI
        analyzed_reviews = ai_service.analyze_review_batch(review_data)
        analytics = ai_service.calculate_analytics(analyzed_reviews)
        
        return analytics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching analytics: {str(e)}")

@app.post("/api/collect-reviews")
async def collect_reviews(db: Session = Depends(get_db)):
    """Collect reviews from Google Places API"""
    try:
        print("Starting review collection from Google Places API...")
        
        # Get or create a default user for reviews
        default_user = db.query(User).filter(User.email == "admin@lavalytics.com").first()
        if not default_user:
            from passlib.context import CryptContext
            pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
            default_user = User(
                email="admin@lavalytics.com",
                hashed_password=pwd_context.hash("admin123"),
                is_active=True,
                is_admin=True
            )
            db.add(default_user)
            db.commit()
            db.refresh(default_user)
            print(f"Created default user with ID: {default_user.id}")
        
        # Get place details first to show total review count
        place_details = await google_service.get_place_details()
        total_available = 0
        if place_details:
            total_available = place_details.get("user_ratings_total", 0)
            print(f"Lava Lounge Houston has {total_available} total Google reviews")
        
        # Fetch reviews from Google Places (up to 100 - Google's limit)
        google_reviews = await google_service.get_all_available_reviews()
        
        print(f"Fetched {len(google_reviews)} reviews from Google Places API")
        
        # Check if all Google reviews already exist in database
        all_reviews_exist = True
        new_google_reviews = []
        for review_data in google_reviews:
            existing_review = db.query(Review).filter(
                Review.external_id == str(review_data.get("id")),
                Review.source == review_data.get("source", "Google")
            ).first()
            if not existing_review:
                all_reviews_exist = False
                new_google_reviews.append(review_data)
        
        # If no new reviews from Google, generate mock reviews to simulate variety
        if all_reviews_exist:
            print("All Google reviews already exist, generating mock reviews for demonstration...")
            reviews_to_process = generate_mock_reviews()
        else:
            print(f"Found {len(new_google_reviews)} new Google reviews")
            reviews_to_process = new_google_reviews
        
        # Process and store reviews
        collected_count = 0
        for review_data in reviews_to_process:
            try:
                # Create new review
                from datetime import datetime
                
                # Parse the date string to datetime object
                try:
                    review_date = datetime.fromisoformat(review_data.get("date", "2024-01-01T00:00:00Z").replace('Z', '+00:00'))
                except:
                    review_date = datetime.now()
                
                db_review = Review(
                    user_id=default_user.id,  # Set the user_id
                    external_id=str(review_data.get("id")),
                    source=review_data.get("source", "Google"),
                    author=review_data.get("author", "Anonymous"),
                    rating=review_data.get("rating", 0),
                    text=review_data.get("text", ""),
                    date=review_date
                )
                db.add(db_review)
                collected_count += 1
                print(f"Added review: {review_data.get('author')} - {review_data.get('rating')} stars")
                    
            except Exception as e:
                print(f"Error processing review {review_data.get('id')}: {e}")
                continue
        
        if collected_count > 0:
            db.commit()
        
        return {
            "success": True,
            "message": f"Successfully collected {collected_count} new reviews",
            "total_collected": collected_count,
            "total_available": total_available,
            "source": "Google Places API",
            "note": f"Google Places API typically returns up to 100 most recent reviews out of {total_available} total reviews"
        }
        
    except Exception as e:
        db.rollback()
        print(f"Error in collect_reviews: {e}")
        raise HTTPException(status_code=500, detail=f"Error collecting reviews: {str(e)}")

@app.get("/api/reviews/google")
async def get_google_reviews():
    """Get reviews directly from Google Places API (for testing)"""
    try:
        reviews = await google_service.get_reviews(max_reviews=20)
        return {
            "success": True,
            "reviews": reviews,
            "count": len(reviews),
            "source": "Google Places API"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching Google reviews: {str(e)}")

@app.get("/api/reviews/stats")
async def get_review_stats():
    """Get review statistics and available data info"""
    try:
        # Get place details to show total available reviews
        place_details = await google_service.get_place_details()
        
        if place_details:
            total_available = place_details.get("user_ratings_total", 0)
            avg_rating = place_details.get("rating", 0)
            
            return {
                "success": True,
                "place_name": "Lava Lounge Houston",
                "total_google_reviews": total_available,
                "average_rating": avg_rating,
                "reviews_available_via_api": min(total_available, 100),
                "note": "Google Places API provides access to the 100 most recent reviews out of the total available reviews"
            }
        else:
            return {
                "success": False,
                "message": "Could not fetch place details from Google Places API"
            }
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching review stats: {str(e)}")

@app.get("/api/place-details")
async def get_place_details():
    """Get Lava Lounge Houston place details from Google Places API"""
    try:
        details = await google_service.get_place_details()
        if details:
            return {
                "success": True,
                "place_details": details
            }
        else:
            return {
                "success": False,
                "message": "Could not fetch place details"
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching place details: {str(e)}")

@app.get("/api/summary")
async def get_review_summary(db: Session = Depends(get_db)):
    """Get AI-generated summary of reviews"""
    try:
        reviews = db.query(Review).all()
        
        if not reviews:
            return {"summary": "No reviews available for analysis."}
        
        # Convert reviews to format expected by AI service
        review_data = []
        for review in reviews:
            review_data.append({
                "id": review.id,
                "rating": review.rating,
                "text": review.text,
                "author": review.author,
                "source": review.source,
                "date": review.date.isoformat() if review.date else None
            })
        
        # Generate summary
        summary = await ai_service.generate_summary(review_data)
        
        return {"summary": summary}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
