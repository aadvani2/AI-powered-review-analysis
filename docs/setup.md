# LavaLytics Setup Guide

This guide will walk you through setting up the LavaLytics project on your local machine for development.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 12+** - [Download PostgreSQL](https://www.postgresql.org/download/)
- **Git** - [Download Git](https://git-scm.com/)

### Verify Installations

```bash
# Check Python version
python --version
# or
python3 --version

# Check Node.js version
node --version

# Check npm version
npm --version

# Check PostgreSQL version
psql --version

# Check Git version
git --version
```

## Project Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd AI-powered-review-analysis
```

### 2. Backend Setup

#### Navigate to Backend Directory

```bash
cd backend
```

#### Create Virtual Environment

```bash
# On macOS/Linux
python3 -m venv venv
source venv/bin/activate

# On Windows
python -m venv venv
venv\Scripts\activate
```

#### Install Dependencies

```bash
pip install -r requirements.txt
```

#### Environment Configuration

1. Copy the environment template:
   ```bash
   cp env.example .env
   ```

2. Edit `.env` with your configuration:
   ```bash
   # Database Configuration
   DATABASE_URL=postgresql://username:password@localhost/lavalytics
   
   # API Keys (Get these from respective platforms)
   OPENAI_API_KEY=your_openai_api_key_here
   GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
   YELP_API_KEY=your_yelp_api_key_here
   
   # JWT Configuration
   SECRET_KEY=your_secret_key_here
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   
   # App Configuration
   APP_NAME=LavaLytics
   DEBUG=True
   ```

#### Database Setup

1. **Create PostgreSQL Database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE lavalytics;
   
   # Create user (optional)
   CREATE USER lavalytics_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE lavalytics TO lavalytics_user;
   
   # Exit PostgreSQL
   \q
   ```

2. **Update DATABASE_URL in .env**
   ```bash
   DATABASE_URL=postgresql://lavalytics_user:your_password@localhost/lavalytics
   ```

#### Run Backend

```bash
# Start the FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`

### 3. Frontend Setup

#### Navigate to Frontend Directory

```bash
cd ../frontend
```

#### Install Dependencies

```bash
npm install
```

#### Environment Configuration

1. Copy the environment template:
   ```bash
   cp env.example .env.local
   ```

2. Edit `.env.local` with your configuration:
   ```bash
   # API Configuration
   NEXT_PUBLIC_API_URL=http://localhost:8000
   
   # NextAuth Configuration
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret_here
   
   # OAuth Providers (Optional for development)
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   ```

#### Run Frontend

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## API Key Setup

### OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Navigate to API Keys
4. Create a new API key
5. Copy the key to your `.env` file

### Google Places API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the Places API
4. Go to Credentials
5. Create an API Key
6. Restrict the key to Places API only
7. Copy the key to your `.env` file

### Yelp API Key

1. Go to [Yelp Developers](https://www.yelp.com/developers/)
2. Create a new app
3. Get your API key
4. Copy the key to your `.env` file

## Development Workflow

### Backend Development

1. **Start the server with auto-reload:**
   ```bash
   uvicorn app.main:app --reload
   ```

2. **API Documentation:**
   - Swagger UI: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`

3. **Database migrations:**
   ```bash
   # Create migration
   alembic revision --autogenerate -m "Description"
   
   # Apply migration
   alembic upgrade head
   ```

### Frontend Development

1. **Start development server:**
   ```bash
   npm run dev
   ```

2. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

3. **Lint code:**
   ```bash
   npm run lint
   ```

## Testing

### Backend Testing

```bash
cd backend

# Run tests
pytest

# Run with coverage
pytest --cov=app

# Run specific test file
pytest tests/test_ai_service.py
```

### Frontend Testing

```bash
cd frontend

# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- --testPathPattern=components
```

## Database Management

### Using psql

```bash
# Connect to database
psql -U username -d lavalytics

# List tables
\dt

# Describe table
\d table_name

# Run SQL query
SELECT * FROM reviews LIMIT 5;

# Exit
\q
```

### Using pgAdmin

1. Install [pgAdmin](https://www.pgadmin.org/)
2. Connect to your PostgreSQL server
3. Navigate to the `lavalytics` database
4. Use the Query Tool for SQL operations

## Troubleshooting

### Common Issues

#### Backend Issues

1. **Import errors:**
   ```bash
   # Ensure virtual environment is activated
   source venv/bin/activate
   
   # Reinstall dependencies
   pip install -r requirements.txt
   ```

2. **Database connection errors:**
   - Check PostgreSQL is running
   - Verify DATABASE_URL in .env
   - Ensure database exists

3. **API key errors:**
   - Verify API keys are correct
   - Check API quotas and limits
   - Ensure APIs are enabled

#### Frontend Issues

1. **Build errors:**
   ```bash
   # Clear cache
   rm -rf .next
   npm run dev
   ```

2. **API connection errors:**
   - Check backend is running
   - Verify NEXT_PUBLIC_API_URL
   - Check CORS configuration

3. **Dependency issues:**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Performance Issues

1. **Slow API responses:**
   - Check database indexes
   - Monitor API rate limits
   - Use caching strategies

2. **Frontend lag:**
   - Check bundle size
   - Optimize images
   - Use React.memo for components

## Deployment Preparation

### Environment Variables

Ensure all environment variables are set for production:

```bash
# Backend
DATABASE_URL=postgresql://user:pass@host/db
OPENAI_API_KEY=prod_key
GOOGLE_PLACES_API_KEY=prod_key
YELP_API_KEY=prod_key
SECRET_KEY=prod_secret

# Frontend
NEXT_PUBLIC_API_URL=https://your-api-domain.com
NEXTAUTH_URL=https://your-domain.com
```

### Build Commands

```bash
# Backend
pip install -r requirements.txt

# Frontend
npm run build
```

## Monitoring and Logs

### Backend Logs

```bash
# View logs
tail -f logs/app.log

# Check errors
grep ERROR logs/app.log
```

### Frontend Logs

Check browser console for frontend errors and network requests.

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the API documentation
3. Check GitHub issues
4. Contact the development team

## Next Steps

After successful setup:

1. **Explore the API:**
   - Visit `http://localhost:8000/docs`
   - Test endpoints with sample data

2. **Customize the Dashboard:**
   - Modify components in `frontend/components/`
   - Update styling in `frontend/app/globals.css`

3. **Add Features:**
   - Implement authentication
   - Add more analytics
   - Create custom reports

4. **Deploy:**
   - Backend: Render, Railway, or Heroku
   - Frontend: Vercel or Netlify

Happy coding! 🚀
