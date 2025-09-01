# LavaLytics - AI-Powered Restaurant Review Analysis

A full-stack AI SaaS application for analyzing customer reviews from Google Reviews and Yelp for Lava Lounge Houston.

## 🚀 Features
<img width="1371" height="725" alt="Screen Shot 2025-08-31 at 9 10 47 PM" src="https://github.com/user-attachments/assets/2f28e556-c62b-41f7-b792-5be9a8a5312a" />
<img width="1424" height="696" alt="Screen Shot 2025-08-31 at 9 10 38 PM" src="https://github.com/user-attachments/assets/6667592f-14f5-4b96-93fb-2fa43498bf93" />
<img width="1398" height="717" alt="Screen Shot 2025-08-31 at 9 10 15 PM" src="https://github.com/user-attachments/assets/34cd2a6e-070a-41df-a5b1-ae169a3d8fa6" />

- **Multi-Source Review Collection**: Automatically fetch reviews from Google Places API and Yelp API
- **AI-Powered Analysis**: Sentiment analysis and aspect-based insights using HuggingFace Transformers
- **Smart Summaries**: Generate actionable insights using GPT-4
- **Real-time Dashboard**: Beautiful analytics dashboard with charts and visualizations
- **PDF Export**: Generate comprehensive reports for management
- **Modern UI**: Responsive design built with Next.js, TailwindCSS, and shadcn/ui

## 🏗️ Architecture

```
LavaLytics/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # AI, Google, Yelp integrations
│   │   └── utils/           
│   └── requirements.txt
├── frontend/                # Next.js app
│   ├── components/          # React components
│   ├── pages/               # App pages
│   ├── utils/               # API utilities
│   └── package.json
└── docs/                    # Documentation
```

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Primary database
- **SQLAlchemy** - ORM for database operations
- **HuggingFace Transformers** - Sentiment analysis models
- **OpenAI GPT-4** - AI-powered insights generation

### Frontend
- **Next.js 14** - React framework with App Router
- **TailwindCSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful component library
- **Recharts** - Data visualization charts
- **NextAuth.js** - Authentication system

### APIs
- **Google Places API** - Review collection
- **Yelp Fusion API** - Review collection
- **OpenAI API** - GPT-4 integration

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- PostgreSQL
- API keys for Google Places, Yelp, and OpenAI

### Backend Setup

1. **Clone and navigate to backend**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your API keys
   ```

5. **Set up database**
   ```bash
   # Create PostgreSQL database
   createdb lavalytics
   ```

6. **Run the backend**
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup

1. **Navigate to frontend**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Run the frontend**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

## 📊 Dashboard Features

### Key Metrics
- Total review count
- Average rating
- Sentiment distribution
- Customer engagement trends

### Analytics
- **Sentiment Analysis**: Positive/negative/neutral breakdown
- **Aspect Performance**: Food, service, ambiance, drinks analysis
- **Trend Charts**: Weekly and monthly review patterns
- **Recent Reviews**: Latest customer feedback with AI insights

### Actions
- **Collect Reviews**: Fetch new reviews from Google and Yelp
- **Export Reports**: Generate PDF analytics reports
- **Real-time Updates**: Live dashboard with latest data

## 🔌 API Endpoints

### Review Collection
- `POST /api/reviews/collect/google` - Collect Google reviews
- `POST /api/reviews/collect/yelp` - Collect Yelp reviews
- `POST /api/reviews/collect/all` - Collect from all sources

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard data
- `POST /api/analytics/summary` - Generate AI summary

### Export
- `POST /api/export/pdf` - Export PDF report

## 🤖 AI Features

### Sentiment Analysis
- Uses HuggingFace RoBERTa model for sentiment classification
- Scores range from -1 (negative) to +1 (positive)
- Aspect-based sentiment analysis for specific categories

### Insight Generation
- GPT-4 powered review summaries
- Actionable insights for management
- Trend identification and recommendations

## 🎨 UI Components

### Design System
- **Color Palette**: Professional blues, greens, and grays
- **Typography**: Clean, readable fonts with proper hierarchy
- **Spacing**: Consistent spacing using Tailwind's scale
- **Shadows**: Subtle shadows for depth and focus

### Responsive Design
- Mobile-first approach
- Breakpoint-based layouts
- Touch-friendly interactions
- Optimized for all screen sizes

## 🔒 Security

### Authentication
- JWT-based authentication
- Secure API endpoints
- Role-based access control
- OAuth integration (Google)

### Data Protection
- API key encryption
- Secure database connections
- Input validation and sanitization
- CORS configuration

## 📈 Performance

### Backend
- Async/await for I/O operations
- Database connection pooling
- Caching strategies
- Optimized AI model loading

### Frontend
- Next.js optimization
- Component lazy loading
- Efficient state management
- Optimized bundle size

## 🚀 Deployment

### Backend (Render/Railway)
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically on push

### Frontend (Vercel)
1. Connect GitHub repository
2. Configure build settings
3. Deploy with preview URLs

## 📝 Environment Variables

### Backend (.env)
```bash
DATABASE_URL=postgresql://user:password@localhost/lavalytics
OPENAI_API_KEY=your_openai_api_key
GOOGLE_PLACES_API_KEY=your_google_places_api_key
YELP_API_KEY=your_yelp_api_key
SECRET_KEY=your_jwt_secret
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=https://your-backend-url.com
NEXTAUTH_SECRET=your_nextauth_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

## 🔮 Roadmap

### Phase 2
- [ ] Email notifications for negative sentiment spikes
- [ ] Advanced filtering and search
- [ ] Custom dashboard widgets
- [ ] Multi-restaurant support

### Phase 3
- [ ] Machine learning insights
- [ ] Predictive analytics
- [ ] Integration with POS systems
- [ ] Mobile app

---

Built with ❤️ for Lava Lounge Houston
