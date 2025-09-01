from sqlalchemy import Column, Integer, String, Float, Text, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Restaurant settings
    google_places_id = Column(String, nullable=True)
    yelp_business_id = Column(String, nullable=True)
    
    reviews = relationship("Review", back_populates="user")

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # Make nullable for development
    source = Column(String)  # "google" or "yelp"
    external_id = Column(String, index=True)  # ID from Google/Yelp (removed unique constraint)
    author = Column(String)
    rating = Column(Float)
    text = Column(Text)
    date = Column(DateTime)
    sentiment_score = Column(Float, nullable=True)
    aspect_tags = Column(JSON, nullable=True)  # {"food": 0.8, "service": -0.2, "ambiance": 0.9}
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="reviews", uselist=False)
    insights = relationship("Insight", back_populates="review")

class Insight(Base):
    __tablename__ = "insights"
    
    id = Column(Integer, primary_key=True, index=True)
    review_id = Column(Integer, ForeignKey("reviews.id"))
    insight_type = Column(String)  # "sentiment", "aspect", "summary"
    content = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    review = relationship("Review", back_populates="insights")

class Analytics(Base):
    __tablename__ = "analytics"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(DateTime, default=func.now())
    total_reviews = Column(Integer, default=0)
    avg_rating = Column(Float, default=0.0)
    sentiment_distribution = Column(JSON)  # {"positive": 0.6, "neutral": 0.3, "negative": 0.1}
    top_aspects = Column(JSON)  # {"food": 0.8, "service": 0.7, "ambiance": 0.9}
    created_at = Column(DateTime(timezone=True), server_default=func.now())
