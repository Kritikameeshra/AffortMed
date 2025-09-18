# Product Requirements Document - URL Shortener Microservice & React Frontend

## Project Overview
**Company:** AFFORDMED® - Technology, Innovation & Affordability  
**Project:** Campus Hiring Evaluation - Full Stack Development  
**Time Limit:** 3 Hours  
**Objective:** Develop a robust HTTP URL Shortener Microservice with React frontend

## 1. Backend Microservice Requirements

### 1.1 Core Architecture
- **Technology:** Node.js/Express microservice
- **Authentication:** Pre-authorized users (no registration/login required)
- **Logging:** MUST use custom logging middleware (no built-in loggers or console.log)
- **Database:** In-memory or file-based storage for evaluation purposes
- **Port:** Configurable (default: 3001)

### 1.2 API Endpoints

#### 1.2.1 Create Short URL
- **Method:** POST
- **Route:** `/shorturls`
- **Request Body:**
  ```json
  {
    "url": "https://very-long-url.com/path",
    "validity": 30,
    "shortcode": "abcd1"
  }
  ```
- **Response (201):**
  ```json
  {
    "shortLink": "https://hostname:port/abcd1",
    "expiry": "2025-01-01T00:30:00Z"
  }
  ```

#### 1.2.2 Redirect Short URL
- **Method:** GET
- **Route:** `/:shortcode`
- **Behavior:** Redirect to original URL
- **Analytics:** Track click data (timestamp, referrer, location)

#### 1.2.3 Get URL Statistics
- **Method:** GET
- **Route:** `/shorturls/:shortcode`
- **Response:** JSON with click statistics, creation/expiry dates, detailed click data

### 1.3 Business Rules
- **Short Link Uniqueness:** All short links must be globally unique
- **Default Validity:** 30 minutes if not specified
- **Custom Shortcodes:** Optional, must be unique and valid (alphanumeric)
- **Auto-generation:** Generate unique shortcode if none provided
- **Error Handling:** Robust error handling with appropriate HTTP status codes

## 2. React Frontend Requirements

### 2.1 Technology Stack
- **Framework:** React
- **UI Library:** Material UI (MANDATORY - no ShadCN or other CSS libraries)
- **Port:** http://localhost:3000
- **Integration:** Must consume backend APIs only

### 2.2 Application Pages

#### 2.2.1 URL Shortener Page
**Functionality:**
- Allow shortening up to 5 URLs concurrently
- Input fields for each URL:
  - Original long URL (required)
  - Validity period in minutes (optional)
  - Preferred shortcode (optional)
- Client-side validation before API calls
- Display results with shortened links and expiry dates

**Validation Rules:**
- Valid URL format
- Validity as positive integer
- Shortcode as alphanumeric string

#### 2.2.2 URL Statistics Page
**Functionality:**
- Display list of all shortened URLs
- For each URL show:
  - Shortened URL with creation/expiry dates
  - Total click count
  - Detailed click data (timestamp, source)

### 2.3 UI/UX Requirements
- **Responsive Design:** Must work on all screen sizes
- **User Experience:** Avoid page clutter, highlight key elements
- **Styling:** Material UI components with custom styling as needed

## 3. Technical Constraints

### 3.1 Logging Requirements
- **MANDATORY:** Use custom logging middleware created in Pre-Test Setup
- **Prohibited:** Built-in language loggers, console.log statements
- **Scope:** Extensive logging throughout application

### 3.2 Error Handling
- **Backend:** Appropriate HTTP status codes and descriptive JSON responses
- **Frontend:** User-friendly error messages and validation feedback
- **Scenarios:** Malformed input, non-existent shortcode, shortcode collision, expired links

### 3.3 Data Persistence
- **Backend:** Store URL mappings, click analytics, expiry information
- **Frontend:** Session-based or persistent storage for created URLs

## 4. Evaluation Criteria

### 4.1 Code Quality
- Clean, maintainable code structure
- Proper error handling
- Efficient API/UI design
- Production-ready code quality

### 4.2 Functionality
- All specified endpoints working correctly
- Frontend integration with backend
- Proper validation and error handling
- Analytics tracking and display

### 4.3 Technical Implementation
- Custom logging middleware usage
- Material UI implementation
- Responsive design
- Client-side validation

## 5. Deliverables

### 5.1 Backend
- Fully functional microservice
- All API endpoints implemented
- Custom logging integration
- Error handling and validation

### 5.2 Frontend
- Responsive React application
- Material UI implementation
- Two main pages (URL Shortener, Statistics)
- Backend API integration

### 5.3 Documentation
- README with setup instructions
- API documentation
- Code comments and structure

## 6. Success Criteria
- ✅ All API endpoints functional
- ✅ React frontend fully integrated
- ✅ Custom logging extensively used
- ✅ Material UI properly implemented
- ✅ Error handling robust
- ✅ Code quality production-ready
- ✅ 3-hour time limit respected
