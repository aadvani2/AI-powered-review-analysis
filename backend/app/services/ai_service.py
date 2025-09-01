import openai
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch
import numpy as np
from typing import Dict, List, Tuple
from ..config import settings

# Initialize OpenAI client only if API key is available
if settings.OPENAI_API_KEY:
    openai.api_key = settings.OPENAI_API_KEY

class AIService:
    def __init__(self):
        # Initialize sentiment analysis pipeline
        try:
            self.sentiment_pipeline = pipeline(
                "sentiment-analysis",
                model="cardiffnlp/twitter-roberta-base-sentiment-latest",
                return_all_scores=True
            )
        except Exception as e:
            print(f"Warning: Could not load sentiment model: {e}")
            self.sentiment_pipeline = None
        
        # Initialize aspect extraction model
        try:
            self.aspect_tokenizer = AutoTokenizer.from_pretrained("cardiffnlp/twitter-roberta-base-sentiment-latest")
            self.aspect_model = AutoModelForSequenceClassification.from_pretrained("cardiffnlp/twitter-roberta-base-sentiment-latest")
        except Exception as e:
            print(f"Warning: Could not load aspect model: {e}")
            self.aspect_tokenizer = None
            self.aspect_model = None
        
        # Define aspect keywords
        self.aspect_keywords = {
            "food": ["food", "dish", "meal", "cuisine", "taste", "flavor", "delicious", "yummy", "bland", "spicy", "cold", "overcooked", "undercooked"],
            "drinks": ["drink", "cocktail", "beer", "wine", "beverage", "alcohol", "bar", "mixology", "watery", "weak", "strong"],
            "service": ["service", "staff", "waiter", "waitress", "server", "attentive", "friendly", "rude", "slow", "ignored", "unhelpful"],
            "ambiance": ["ambiance", "atmosphere", "decor", "music", "lighting", "vibe", "cozy", "romantic", "noisy", "crowded", "dirty"],
            "cleanliness": ["clean", "dirty", "hygiene", "sanitary", "messy", "tidy", "sticky", "dusty", "smelly"],
            "value": ["price", "expensive", "cheap", "worth", "value", "cost", "affordable", "overpriced", "rip-off"],
            "wait_time": ["wait", "line", "queue", "slow", "fast", "immediate", "delayed", "reservation"],
            "portion_size": ["portion", "size", "small", "large", "generous", "skimpy", "filling"]
        }
    
    def analyze_sentiment(self, text: str) -> float:
        """Analyze sentiment of review text and return score between -1 and 1"""
        try:
            if not self.sentiment_pipeline:
                # Fallback to simple keyword-based sentiment for development
                return self._simple_sentiment_analysis(text)
            
            result = self.sentiment_pipeline(text)
            
            # Map sentiment labels to scores
            sentiment_scores = {
                "LABEL_0": -1.0,  # Negative
                "LABEL_1": 0.0,   # Neutral
                "LABEL_2": 1.0    # Positive
            }
            
            # Get the highest confidence sentiment
            best_sentiment = max(result[0], key=lambda x: x['score'])
            return sentiment_scores[best_sentiment['label']]
            
        except Exception as e:
            print(f"Error in sentiment analysis: {e}")
            return self._simple_sentiment_analysis(text)
    
    def _simple_sentiment_analysis(self, text: str) -> float:
        """Simple keyword-based sentiment analysis as fallback"""
        text_lower = text.lower()
        positive_words = ["good", "great", "excellent", "amazing", "delicious", "friendly", "fast", "clean", "love", "best", "wonderful", "fantastic"]
        negative_words = ["bad", "terrible", "awful", "slow", "rude", "dirty", "expensive", "hate", "worst", "disgusting", "horrible", "disappointing"]
        
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if positive_count > negative_count:
            return 0.5
        elif negative_count > positive_count:
            return -0.5
        else:
            return 0.0
    
    def extract_aspects(self, text: str) -> Dict[str, float]:
        """Extract aspect-based sentiment scores for different categories"""
        aspects = {}
        
        for aspect, keywords in self.aspect_keywords.items():
            aspect_score = 0.0
            keyword_count = 0
            
            for keyword in keywords:
                if keyword.lower() in text.lower():
                    # Enhanced keyword-based scoring
                    # Positive words get +0.5, negative words get -0.5
                    if any(pos_word in text.lower() for pos_word in ["good", "great", "excellent", "amazing", "delicious", "friendly", "fast", "clean", "love", "best", "wonderful", "fantastic"]):
                        aspect_score += 0.5
                    elif any(neg_word in text.lower() for neg_word in ["bad", "terrible", "awful", "slow", "rude", "dirty", "expensive", "hate", "worst", "disgusting", "horrible", "disappointing", "cold", "overcooked", "undercooked", "watery", "weak", "ignored", "unhelpful", "noisy", "crowded", "sticky", "dusty", "smelly", "rip-off", "skimpy"]):
                        aspect_score -= 0.5
                    else:
                        aspect_score += 0.1  # Neutral mention
                    keyword_count += 1
            
            if keyword_count > 0:
                # Normalize score to -1 to 1 range
                aspects[aspect] = max(-1.0, min(1.0, aspect_score / keyword_count))
            else:
                aspects[aspect] = 0.0
        
        return aspects
    
    def analyze_low_rating_review(self, review: Dict) -> Dict:
        """Special analysis for low rating reviews (3.5 or less)"""
        text = review.get('text', '')
        rating = review.get('rating', 0)
        
        # Enhanced analysis for low ratings
        analysis = {
            'rating': rating,
            'sentiment_score': self.analyze_sentiment(text),
            'aspect_tags': self.extract_aspects(text),
            'is_low_rating': rating <= 3.5,
            'priority_level': self._get_priority_level(rating, text),
            'key_issues': self._extract_key_issues(text),
            'recommendations': self._generate_recommendations(rating, text)
        }
        
        return analysis
    
    def _get_priority_level(self, rating: float, text: str) -> str:
        """Determine priority level for low rating reviews"""
        if rating <= 2.0:
            return "HIGH"
        elif rating <= 3.0:
            return "MEDIUM"
        elif rating <= 3.5:
            return "LOW"
        else:
            return "NORMAL"
    
    def _extract_key_issues(self, text: str) -> List[str]:
        """Extract key issues mentioned in negative reviews"""
        text_lower = text.lower()
        issues = []
        
        # Check for specific negative patterns
        if any(word in text_lower for word in ["slow", "wait", "line", "queue"]):
            issues.append("Long wait times")
        if any(word in text_lower for word in ["rude", "unfriendly", "ignored", "unhelpful"]):
            issues.append("Poor service attitude")
        if any(word in text_lower for word in ["cold", "overcooked", "undercooked", "bland"]):
            issues.append("Food quality issues")
        if any(word in text_lower for word in ["dirty", "messy", "sticky", "dusty"]):
            issues.append("Cleanliness problems")
        if any(word in text_lower for word in ["expensive", "overpriced", "rip-off"]):
            issues.append("Pricing concerns")
        if any(word in text_lower for word in ["noisy", "crowded", "uncomfortable"]):
            issues.append("Ambiance issues")
        
        return issues if issues else ["General dissatisfaction"]
    
    def _generate_recommendations(self, rating: float, text: str) -> List[str]:
        """Generate actionable recommendations for low ratings"""
        recommendations = []
        
        if rating <= 2.0:
            recommendations.append("Immediate attention required")
            recommendations.append("Consider customer outreach")
            recommendations.append("Review operational procedures")
        elif rating <= 3.0:
            recommendations.append("Address specific issues mentioned")
            recommendations.append("Improve staff training")
            recommendations.append("Monitor service quality")
        elif rating <= 3.5:
            recommendations.append("Minor improvements needed")
            recommendations.append("Focus on consistency")
        
        return recommendations
    
    async def generate_summary(self, reviews: List[Dict]) -> str:
        """Generate AI-powered summary of reviews using GPT-4"""
        try:
            if not settings.OPENAI_API_KEY:
                return self._generate_mock_summary(reviews)
            
            # Separate low and high rating reviews
            low_ratings = [r for r in reviews if r.get('rating', 0) <= 3.5]
            high_ratings = [r for r in reviews if r.get('rating', 0) > 3.5]
            
            # Prepare review data for summary
            review_texts = []
            for r in reviews[:10]:  # Limit to 10 reviews
                rating = r.get('rating', 0)
                text = r.get('text', '')
                review_texts.append(f"Rating: {rating}/5 - {text}")
            
            reviews_text = "\n".join(review_texts)
            
            prompt = f"""
            Analyze these restaurant reviews and provide a concise summary highlighting:
            1. Overall sentiment trends
            2. Most praised aspects
            3. Common complaints and issues
            4. Specific problems from low ratings (3.5 or less)
            5. Key insights for management
            6. Priority areas for improvement
            
            Reviews:
            {reviews_text}
            
            Please provide a 3-4 sentence summary that would be useful for restaurant managers, with special attention to low ratings and their causes.
            """
            
            response = await openai.ChatCompletion.acreate(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are a restaurant analytics expert. Provide clear, actionable insights with focus on identifying and solving problems."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=300,
                temperature=0.7
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            print(f"Error generating summary: {e}")
            return self._generate_mock_summary(reviews)
    
    def _generate_mock_summary(self, reviews: List[Dict]) -> str:
        """Generate a mock summary for development"""
        if not reviews:
            return "No reviews available for analysis."
        
        avg_rating = sum(r.get('rating', 0) for r in reviews) / len(reviews)
        low_ratings = [r for r in reviews if r.get('rating', 0) <= 3.5]
        low_rating_percentage = (len(low_ratings) / len(reviews)) * 100
        
        summary = f"Analysis of {len(reviews)} reviews shows an average rating of {avg_rating:.1f}/5. "
        
        if low_ratings:
            summary += f"{low_rating_percentage:.0f}% of reviews are 3.5 stars or below, indicating areas for improvement. "
            summary += "Key issues mentioned include service speed, food quality, and cleanliness. "
            summary += "Immediate attention recommended for low-rating feedback."
        else:
            summary += "All reviews are above 3.5 stars, showing strong customer satisfaction."
        
        return summary
    
    def analyze_review_batch(self, reviews: List[Dict]) -> List[Dict]:
        """Analyze a batch of reviews for sentiment and aspects"""
        analyzed_reviews = []
        
        for review in reviews:
            text = review['text']
            rating = review.get('rating', 0)
            
            # Use enhanced analysis for low ratings
            if rating <= 3.5:
                analysis = self.analyze_low_rating_review(review)
                review.update(analysis)
            else:
                # Standard analysis for high ratings
                sentiment_score = self.analyze_sentiment(text)
                aspect_tags = self.extract_aspects(text)
                review['sentiment_score'] = sentiment_score
                review['aspect_tags'] = aspect_tags
                review['is_low_rating'] = False
                review['priority_level'] = 'NORMAL'
            
            analyzed_reviews.append(review)
        
        return analyzed_reviews
    
    def get_sentiment_label(self, score: float) -> str:
        """Convert sentiment score to label"""
        if score >= 0.3:
            return "positive"
        elif score <= -0.3:
            return "negative"
        else:
            return "neutral"
    
    def calculate_analytics(self, reviews: List[Dict]) -> Dict:
        """Calculate analytics from analyzed reviews"""
        if not reviews:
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
        
        # Basic stats
        total_reviews = len(reviews)
        avg_rating = sum(r['rating'] for r in reviews) / total_reviews
        avg_sentiment = sum(r.get('sentiment_score', 0) for r in reviews) / total_reviews
        
        # Sentiment distribution
        sentiment_counts = {"positive": 0, "neutral": 0, "negative": 0}
        for review in reviews:
            sentiment = self.get_sentiment_label(review.get('sentiment_score', 0))
            sentiment_counts[sentiment] += 1
        
        # Low rating analysis
        low_ratings = [r for r in reviews if r.get('rating', 0) <= 3.5]
        low_rating_count = len(low_ratings)
        low_rating_percentage = (low_rating_count / total_reviews) * 100
        
        priority_breakdown = {"HIGH": 0, "MEDIUM": 0, "LOW": 0}
        common_issues = []
        
        for review in low_ratings:
            priority = review.get('priority_level', 'LOW')
            priority_breakdown[priority] += 1
            
            issues = review.get('key_issues', [])
            common_issues.extend(issues)
        
        # Count most common issues
        issue_counts = {}
        for issue in common_issues:
            issue_counts[issue] = issue_counts.get(issue, 0) + 1
        
        # Sort issues by frequency
        sorted_issues = sorted(issue_counts.items(), key=lambda x: x[1], reverse=True)
        top_issues = [issue for issue, count in sorted_issues[:5]]  # Top 5 issues
        
        # Aspect analysis
        aspect_scores = {}
        aspect_counts = {}
        
        for review in reviews:
            aspect_tags = review.get('aspect_tags', {})
            for aspect, score in aspect_tags.items():
                if aspect not in aspect_scores:
                    aspect_scores[aspect] = 0.0
                    aspect_counts[aspect] = 0
                
                aspect_scores[aspect] += score
                aspect_counts[aspect] += 1
        
        # Calculate average aspect scores
        top_aspects = {}
        for aspect in aspect_scores:
            if aspect_counts[aspect] > 0:
                top_aspects[aspect] = aspect_scores[aspect] / aspect_counts[aspect]
        
        # Sort aspects by score
        top_aspects = dict(sorted(top_aspects.items(), key=lambda x: x[1], reverse=True))
        
        return {
            "total_reviews": total_reviews,
            "avg_rating": round(avg_rating, 2),
            "sentiment_distribution": sentiment_counts,
            "top_aspects": top_aspects,
            "avg_sentiment": round(avg_sentiment, 3),
            "low_rating_analysis": {
                "count": low_rating_count,
                "percentage": round(low_rating_percentage, 1),
                "priority_breakdown": priority_breakdown,
                "common_issues": top_issues
            }
        }
