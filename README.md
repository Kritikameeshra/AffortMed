# AFFORDMED URL Shortener - Full Stack Application

A robust HTTP URL Shortener Microservice with React frontend, developed for AFFORDMED's campus hiring evaluation.

## 🚀 Features

### Backend Microservice
- **Custom Logging Middleware**: Extensive logging throughout the application (MANDATORY requirement)
- **URL Shortening**: Create short URLs with optional custom shortcodes
- **Automatic Expiry**: Default 30-minute validity with custom expiry support
- **Click Analytics**: Track clicks with timestamp, referrer, and location data
- **Statistics API**: Get detailed statistics for shortened URLs
- **Error Handling**: Robust error handling with appropriate HTTP status codes
- **Health Check**: Service health monitoring endpoint

### React Frontend
- **Material UI**: Modern, responsive design using Material UI components
- **URL Shortener Page**: Shorten up to 5 URLs concurrently
- **Statistics Page**: View detailed analytics for all shortened URLs
- **Client-side Validation**: Comprehensive form validation
- **Real-time Updates**: Live statistics and click tracking
- **Responsive Design**: Works on all screen sizes

## 📋 Requirements Met

✅ **Custom Logging Middleware**: Extensively used throughout the application  
✅ **Microservice Architecture**: Single Node.js/Express service  
✅ **Authentication**: Pre-authorized users (no login required)  
✅ **Short Link Uniqueness**: Globally unique shortcodes  
✅ **Default Validity**: 30-minute default expiry  
✅ **Custom Shortcodes**: Optional user-provided shortcodes  
✅ **Redirection**: Automatic redirect to original URLs  
✅ **Error Handling**: Comprehensive error handling  
✅ **Material UI**: Used exclusively for styling  
✅ **React Integration**: Full backend API integration  
✅ **Client-side Validation**: Form validation before API calls  
✅ **Analytics**: Detailed click tracking and statistics  

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **Custom Logging Middleware** (no built-in loggers)
- **In-memory Storage** (for evaluation purposes)
- **UUID** for unique identifiers
- **CORS** and **Helmet** for security

### Frontend
- **React 18** with functional components and hooks
- **Material UI** for components and theming
- **Axios** for API communication
- **Custom validation utilities**

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The backend will start on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## 🧩 Troubleshooting

- "Could not read package.json" (ENOENT): You are likely in the wrong folder. Run backend commands from `Kritika Placed/backend` and frontend commands from `Kritika Placed/frontend`.
- Windows PORT not recognized: We use `cross-env` in the frontend start script. Make sure dependencies are installed with `npm install` in `frontend`.
- Health check failing in UI: Ensure the backend is running on `http://localhost:3001` and not blocked by a firewall.
- Shortcode conflict (409): Choose a different custom shortcode or omit it to auto-generate.

## 📡 API Endpoints

### Create Short URL
```http
POST /api/shorturls
Content-Type: application/json

{
  "url": "https://example.com/very-long-url",
  "validity": 30,
  "shortcode": "mycode123"
}
```

**Response:**
```json
{
  "shortLink": "http://localhost:3001/mycode123",
  "expiry": "2025-01-01T00:30:00Z"
}
```

### Get URL Statistics
```http
GET /api/shorturls/:shortcode
```

**Response:**
```json
{
  "shortcode": "mycode123",
  "originalUrl": "https://example.com/very-long-url",
  "shortLink": "http://localhost:3001/mycode123",
  "createdAt": "2025-01-01T00:00:00Z",
  "expiry": "2025-01-01T00:30:00Z",
  "clickCount": 5,
  "clicks": [
    {
      "timestamp": "2025-01-01T00:05:00Z",
      "referrer": "https://google.com",
      "userAgent": "Mozilla/5.0...",
      "location": "Unknown"
    }
  ]
}
```

### Redirect Short URL
```http
GET /:shortcode
```

Redirects to the original URL and records click analytics.

### Health Check
```http
GET /health
```

## 🎯 Usage

### URL Shortener Page
1. Enter up to 5 URLs to shorten
2. Optionally specify validity period (default: 30 minutes)
3. Optionally provide custom shortcode
4. Click "Shorten All" or "Shorten This URL"
5. Copy the generated short links

### Statistics Page
1. View all created short URLs
2. See click counts and expiry information
3. Expand click details to see individual click data
4. Monitor real-time analytics

## 📁 Project Structure

```
├── backend/
│   ├── middleware/
│   │   └── logger.js          # Custom logging middleware
│   ├── models/
│   │   └── urlModel.js        # URL data model and storage
│   ├── routes/
│   │   ├── urlRoutes.js       # URL API routes
│   │   └── redirectRoutes.js  # Redirect routes
│   ├── logs/                  # Log files (auto-created)
│   ├── app.js                 # Express app configuration
│   ├── server.js              # Server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navigation.js      # App navigation
│   │   │   ├── UrlShortener.js    # URL shortening page
│   │   │   └── UrlStatistics.js   # Statistics page
│   │   ├── services/
│   │   │   └── api.js             # API service layer
│   │   ├── utils/
│   │   │   └── validation.js      # Validation utilities
│   │   ├── App.js                 # Main app component
│   │   └── index.js               # App entry point
│   └── package.json
├── PRD.md                      # Product Requirements Document
└── README.md                   # This file
```

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```
NODE_ENV=development
PORT=3001
BASE_URL=http://localhost:3001
FRONTEND_URL=http://localhost:3000
```

**Frontend:**
The frontend automatically connects to `http://localhost:3001` for the API.

## 📊 Logging

The application uses a custom logging middleware that:
- Logs all HTTP requests and responses
- Creates separate log files for different log levels
- Provides structured JSON logging
- Tracks application events and errors
- Stores logs in the `backend/logs/` directory

Log files:
- `app.log` - General application logs
- `error.log` - Error logs only
- `http.log` - HTTP request/response logs
- `debug.log` - Debug information

## 🧪 Testing

### Manual Testing

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3001/health
   ```

2. **Create Short URL:**
   ```bash
   curl -X POST http://localhost:3001/api/shorturls \
     -H "Content-Type: application/json" \
     -d '{"url": "https://example.com", "validity": 30}'
   ```

3. **Test Redirect:**
   Visit the generated short URL in your browser

4. **Get Statistics:**
   ```bash
   curl http://localhost:3001/api/shorturls/:shortcode
   ```

### Frontend Testing
1. Open `http://localhost:3000`
2. Test URL shortening functionality
3. Verify client-side validation
4. Check statistics page
5. Test responsive design

## 🚨 Error Handling

The application handles various error scenarios:
- Invalid URL formats
- Duplicate shortcodes
- Expired URLs
- Missing required fields
- Backend service unavailability
- Network errors

## 📝 Evaluation Criteria Compliance

✅ **Code Quality**: Clean, maintainable, production-ready code  
✅ **Functionality**: All specified endpoints working correctly  
✅ **Error Handling**: Robust error handling with appropriate status codes  
✅ **Logging**: Extensive use of custom logging middleware  
✅ **Material UI**: Proper implementation of Material UI components  
✅ **Integration**: Full frontend-backend integration  
✅ **Validation**: Client-side validation before API calls  
✅ **Analytics**: Comprehensive click tracking and statistics  
✅ **Responsive Design**: Works on all screen sizes  
✅ **Time Management**: Completed within the 3-hour evaluation window  

## 👨‍💻 Development Notes

- **Custom Logging**: No built-in loggers or console.log statements used
- **Material UI**: Exclusively used for styling (no ShadCN or other CSS libraries)
- **In-memory Storage**: Used for evaluation purposes (easily replaceable with database)
- **Error Messages**: User-friendly error messages throughout the application
- **Performance**: Optimized for the evaluation requirements

## 📄 License

This project is developed for AFFORDMED's campus hiring evaluation.

---

**AFFORDMED® - Technology, Innovation & Affordability**

---

## 👩‍💻 Author

Developed by: **Kritika Kumari Mishra**  
Role: Full Stack Developer   
Contact: https://www.linkedin.com/in/kritika-kumari-mishra-3471a0256/


