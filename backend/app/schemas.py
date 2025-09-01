from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

# User schemas
class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    google_places_id: Optional[str] = None
    yelp_business_id: Optional[str] = None

class User(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    google_places_id: Optional[str]
    yelp_business_id: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Review schemas
class ReviewBase(BaseModel):
    source: str
    external_id: str
    author: str
    rating: float
    text: str
    date: datetime

class ReviewCreate(ReviewBase):
    pass

class ReviewResponse(BaseModel):
    id: int
    source: str
    external_id: str
    author: str
    rating: float
    text: str
    date: datetime
    sentiment_score: Optional[float]
    aspect_tags: Optional[Dict[str, float]]
    created_at: datetime
    
    class Config:
        from_attributes = True

class Review(ReviewBase):
    id: int
    user_id: int
    sentiment_score: Optional[float]
    aspect_tags: Optional[Dict[str, float]]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Insight schemas
class InsightBase(BaseModel):
    insight_type: str
    content: Dict[str, Any]

class InsightCreate(InsightBase):
    review_id: int

class Insight(InsightBase):
    id: int
    review_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Analytics schemas
class AnalyticsBase(BaseModel):
    total_reviews: int
    avg_rating: float
    sentiment_distribution: Dict[str, float]
    top_aspects: Dict[str, float]

class AnalyticsResponse(BaseModel):
    total_reviews: int
    avg_rating: float
    sentiment_distribution: Dict[str, float]
    top_aspects: Dict[str, float]
    avg_sentiment: float
    low_rating_analysis: Dict[str, Any]

class Analytics(AnalyticsBase):
    id: int
    user_id: int
    date: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

# Dashboard response
class DashboardData(BaseModel):
    total_reviews: int
    avg_rating: float
    sentiment_breakdown: Dict[str, int]
    top_aspects: Dict[str, float]
    recent_reviews: List[Review]
    weekly_trends: List[Dict[str, Any]]
    monthly_trends: List[Dict[str, Any]]

# API Response schemas
class APIResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None

# Authentication schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
