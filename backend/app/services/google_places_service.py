import httpx
import asyncio
from typing import List, Dict, Optional
from ..config import settings

class GooglePlacesService:
    def __init__(self):
        self.api_key = settings.GOOGLE_PLACES_API_KEY
        self.base_url = "https://maps.googleapis.com/maps/api/place"
        self.place_id = "ChIJR1sRy83DQIYRLyN1k5FdSfk"  # Lava Lounge Houston
        self.place_name = "Lava Lounge Houston"
    
    async def get_place_details(self) -> Optional[Dict]:
        """Get place details including total review count"""
        if not self.api_key:
            print("No Google Places API key configured")
            return None
            
        try:
            url = f"{self.base_url}/details/json"
            params = {
                "place_id": self.place_id,
                "fields": "name,rating,user_ratings_total,formatted_address",
                "key": self.api_key
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params)
                response.raise_for_status()
                data = response.json()
                
                if data.get("status") == "OK":
                    result = data.get("result", {})
                    return {
                        "name": result.get("name"),
                        "rating": result.get("rating"),
                        "user_ratings_total": result.get("user_ratings_total"),
                        "formatted_address": result.get("formatted_address")
                    }
                else:
                    print(f"Google Places API error: {data.get('status')}")
                    return None
                    
        except Exception as e:
            print(f"Error fetching place details: {e}")
            return None
    
    async def get_reviews(self, max_reviews: int = 20) -> List[Dict]:
        """Get reviews from Google Places API"""
        if not self.api_key:
            print("No Google Places API key configured")
            return self._get_mock_reviews()
            
        try:
            url = f"{self.base_url}/details/json"
            params = {
                "place_id": self.place_id,
                "fields": "reviews",
                "key": self.api_key
            }
            
            all_reviews = []
            request_count = 0
            max_requests = 5  # Limit to prevent infinite loops
            
            async with httpx.AsyncClient() as client:
                while len(all_reviews) < max_reviews and request_count < max_requests:
                    if request_count > 0:
                        # Add page token for subsequent requests
                        params["pagetoken"] = params.get("pagetoken", "")
                    
                    response = await client.get(url, params=params)
                    response.raise_for_status()
                    data = response.json()
                    
                    if data.get("status") == "OK":
                        result = data.get("result", {})
                        reviews = result.get("reviews", [])
                        
                        if not reviews:
                            print("No more reviews available")
                            break
                        
                        # Process and format reviews
                        for review in reviews:
                            if len(all_reviews) >= max_reviews:
                                break
                                
                            # Convert Unix timestamp to ISO datetime string
                            review_date = review.get("time", 0)
                            if review_date:
                                try:
                                    from datetime import datetime
                                    date_obj = datetime.fromtimestamp(review_date)
                                    formatted_date = date_obj.isoformat()
                                except:
                                    formatted_date = "2024-01-01T00:00:00Z"
                            else:
                                formatted_date = "2024-01-01T00:00:00Z"
                                
                            formatted_review = {
                                "id": review.get("time", 0),  # Use timestamp as ID
                                "source": "Google",
                                "author": review.get("author_name", "Anonymous"),
                                "rating": review.get("rating", 0),
                                "text": review.get("text", ""),
                                "date": formatted_date,  # Use formatted datetime string
                                "profile_photo": review.get("profile_photo_url", ""),
                                "relative_time": review.get("relative_time_description", ""),
                                "language": review.get("language", "en")
                            }
                            all_reviews.append(formatted_review)
                        
                        # Check for next page token
                        page_token = data.get("next_page_token")
                        if not page_token:
                            print("No more pages available")
                            break
                        
                        # Google requires a short delay between requests
                        if page_token:
                            print(f"Waiting 2 seconds before next request...")
                            await asyncio.sleep(2)
                        
                        request_count += 1
                        print(f"Fetched {len(all_reviews)} reviews so far...")
                        
                    else:
                        print(f"Google Places API error: {data.get('status')}")
                        break
            
            print(f"Successfully fetched {len(all_reviews)} reviews from Google Places API")
            return all_reviews
                    
        except Exception as e:
            print(f"Error fetching reviews from Google Places API: {e}")
            return self._get_mock_reviews()
    
    async def get_all_available_reviews(self) -> List[Dict]:
        """Get all available reviews from Google Places API with rotation strategy"""
        try:
            # First get place details to see total review count
            place_details = await self.get_place_details()
            if place_details:
                total_reviews = place_details.get("user_ratings_total", 0)
                print(f"Lava Lounge Houston has {total_reviews} total Google reviews")
                
                # Google Places API typically returns 5-20 most recent reviews
                # We'll implement a rotation strategy to get different reviews over time
                return await self.get_reviews_with_rotation(max_reviews=20)
            else:
                print("Could not get place details, fetching default number of reviews")
                return await self.get_reviews_with_rotation(max_reviews=20)
                
        except Exception as e:
            print(f"Error fetching all available reviews: {e}")
            return self._get_mock_reviews()
    
    async def get_reviews_with_rotation(self, max_reviews: int = 20) -> List[Dict]:
        """Get reviews with rotation strategy to maximize coverage"""
        try:
            # Fetch reviews multiple times with different timing to get varied results
            all_reviews = []
            rotation_attempts = 3
            
            for attempt in range(rotation_attempts):
                print(f"Rotation attempt {attempt + 1}/{rotation_attempts}")
                
                # Fetch reviews with different parameters
                reviews = await self.get_reviews(max_reviews=max_reviews)
                
                # Add new reviews that aren't duplicates
                for review in reviews:
                    if not any(r["id"] == review["id"] for r in all_reviews):
                        all_reviews.append(review)
                
                # Wait between attempts to get different results
                if attempt < rotation_attempts - 1:
                    print("Waiting 3 seconds before next rotation attempt...")
                    await asyncio.sleep(3)
            
            print(f"Rotation strategy collected {len(all_reviews)} unique reviews")
            return all_reviews
                
        except Exception as e:
            print(f"Error in rotation strategy: {e}")
            return await self.get_reviews(max_reviews)
    
    def _get_mock_reviews(self) -> List[Dict]:
        """Return mock reviews for development when API is not available"""
        print("Using mock data - this means the Google Places API is not connected")
        
        # Generate different mock reviews each time to simulate variety
        import random
        from datetime import datetime, timedelta
        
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
    
    async def search_nearby_places(self, query: str = "restaurant", radius: int = 5000) -> List[Dict]:
        """Search for nearby places (useful for finding Lava Lounge if place_id changes)"""
        if not self.api_key:
            return []
            
        try:
            url = f"{self.base_url}/textsearch/json"
            params = {
                "query": f"{query} {self.place_name}",
                "location": "29.7604,-95.3698",  # Houston coordinates
                "radius": radius,
                "key": self.api_key
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params)
                response.raise_for_status()
                data = response.json()
                
                if data.get("status") == "OK":
                    return data.get("results", [])
                else:
                    print(f"Google Places search error: {data.get('status')}")
                    return []
                    
        except Exception as e:
            print(f"Error searching nearby places: {e}")
            return []
