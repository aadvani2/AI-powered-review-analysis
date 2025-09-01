import httpx
from typing import List, Dict, Optional
from ..config import settings
import asyncio

class YelpService:
    def __init__(self):
        self.api_key = settings.YELP_API_KEY
        self.base_url = "https://api.yelp.com/v3"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}" if self.api_key else "",
            "Content-Type": "application/json"
        }
    
    async def search_business(self, query: str, location: str = "Houston, TX") -> Optional[Dict]:
        """Search for a business on Yelp"""
        if not self.api_key:
            print("Warning: Yelp API key not configured")
            return None
            
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/businesses/search",
                    headers=self.headers,
                    params={
                        "term": query,
                        "location": location,
                        "limit": 1
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get("businesses"):
                        return data["businesses"][0]  # Return first result
                
                return None
                
        except Exception as e:
            print(f"Error searching Yelp: {e}")
            return None
    
    async def get_business_reviews(self, business_id: str, max_reviews: int = 20) -> List[Dict]:
        """Fetch reviews for a specific business"""
        if not self.api_key:
            print("Warning: Yelp API key not configured, returning mock data")
            return self._get_mock_reviews()
            
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/businesses/{business_id}/reviews",
                    headers=self.headers,
                    params={
                        "limit": max_reviews
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    reviews = data.get("reviews", [])
                    
                    # Process and format reviews
                    formatted_reviews = []
                    for review in reviews:
                        formatted_review = {
                            "source": "yelp",
                            "external_id": str(review.get("id", "")),
                            "author": review.get("user", {}).get("name", "Anonymous"),
                            "rating": float(review.get("rating", 0)),
                            "text": review.get("text", ""),
                            "date": review.get("time_created"),  # ISO format string
                            "profile_photo": review.get("user", {}).get("image_url", ""),
                            "url": review.get("url", "")
                        }
                        formatted_reviews.append(formatted_review)
                    
                    return formatted_reviews
                
                return []
                
        except Exception as e:
            print(f"Error fetching Yelp reviews: {e}")
            return self._get_mock_reviews()
    
    def _get_mock_reviews(self) -> List[Dict]:
        """Return mock Yelp reviews for development"""
        return [
            {
                "source": "yelp",
                "external_id": "mock_yelp_1",
                "author": "Mike R.",
                "rating": 4.0,
                "text": "Great atmosphere and cocktails! Perfect for date night.",
                "date": "2024-01-15T10:30:00Z",
                "profile_photo": "",
                "url": ""
            },
            {
                "source": "yelp",
                "external_id": "mock_yelp_2",
                "author": "Jennifer L.",
                "rating": 5.0,
                "text": "Best drinks in Houston! Love the vibe and music selection.",
                "date": "2024-01-14T15:45:00Z",
                "profile_photo": "",
                "url": ""
            }
        ]
    
    async def search_lava_lounge_houston(self) -> Optional[Dict]:
        """Specifically search for Lava Lounge Houston on Yelp"""
        if not self.api_key:
            print("Warning: Yelp API key not configured")
            return None
            
        query = "Lava Lounge"
        return await self.search_business(query)
    
    async def get_lava_lounge_reviews(self) -> List[Dict]:
        """Get reviews specifically for Lava Lounge Houston from Yelp"""
        if not self.api_key:
            print("Warning: Yelp API key not configured, returning mock data")
            return self._get_mock_reviews()
        
        # First search for the business
        business = await self.search_lava_lounge_houston()
        
        if not business:
            print("Could not find Lava Lounge Houston on Yelp")
            return self._get_mock_reviews()
        
        business_id = business.get("id")
        if not business_id:
            print("No business ID found for Lava Lounge Houston on Yelp")
            return self._get_mock_reviews()
        
        # Get reviews for this business
        reviews = await self.get_business_reviews(business_id)
        print(f"Found {len(reviews)} Yelp reviews for Lava Lounge Houston")
        
        return reviews
    
    def format_review_for_db(self, review: Dict, user_id: int) -> Dict:
        """Format a Yelp review for database storage"""
        return {
            "user_id": user_id,
            "source": "yelp",
            "external_id": review["external_id"],
            "author": review["author"],
            "rating": review["rating"],
            "text": review["text"],
            "date": review["date"]
        }
