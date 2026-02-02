# AI Smart Traffic Violation & Risk Analysis System - Backend

## Overview

This is the backend server for the AI Smart Traffic Violation & Risk Analysis System. It provides REST APIs for managing traffic violations, analyzing risks, generating analytics, and providing AI-powered insights.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **OpenAI API** - AI insights generation
- **Joi** - Data validation
- **Helmet** - Security middleware
- **Rate Limiting** - API protection

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```
Edit `.env` with your configuration:
- `MONGODB_URI`: MongoDB connection string
- `OPENAI_API_KEY`: Your OpenAI API key
- `PORT`: Server port (default: 5000)

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Violations
- `GET /api/violations` - Get all violations with filtering
- `GET /api/violations/:id` - Get single violation
- `POST /api/violations` - Create new violation
- `PUT /api/violations/:id` - Update violation
- `DELETE /api/violations/:id` - Delete violation
- `GET /api/violations/stats` - Get violation statistics

### Risks
- `GET /api/risks` - Get all risks
- `GET /api/risks/high-risk` - Get high risk areas
- `POST /api/risks/analyze` - Analyze risk for location
- `PUT /api/risks/:id/status` - Update risk status
- `DELETE /api/risks/:id` - Delete risk

### Analytics
- `GET /api/analytics` - Get comprehensive analytics
- `GET /api/analytics/realtime` - Get real-time statistics
- `GET /api/analytics/trends` - Get trends analysis

### Insights
- `GET /api/insights` - Get all insights
- `POST /api/insights/generate` - Generate new AI insight
- `POST /api/insights/automated` - Generate automated insights
- `DELETE /api/insights/:id` - Delete insight

### Health Check
- `GET /api/health` - Server health status

## Data Models

### Violation
```javascript
{
  timestamp: Date,
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  violationType: String, // 'speeding', 'red_light', 'illegal_parking', 'wrong_way', 'other'
  severity: String, // 'low', 'medium', 'high'
  vehicleInfo: {
    licensePlate: String,
    vehicleType: String, // 'car', 'truck', 'motorcycle', 'bus'
    color: String,
    make: String,
    model: String
  },
  evidence: {
    imageUrl: String,
    videoUrl: String,
    description: String
  },
  fine: Number,
  status: String // 'pending', 'paid', 'disputed', 'resolved'
}
```

### Risk
```javascript
{
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  riskLevel: String, // 'low', 'medium', 'high', 'critical'
  riskScore: Number, // 0-100
  factors: [String],
  timeWindow: {
    start: Date,
    end: Date
  },
  recommendations: [String],
  isActive: Boolean
}
```

### Insight
```javascript
{
  type: String, // 'pattern', 'prediction', 'recommendation'
  title: String,
  description: String,
  confidence: Number, // 0-1
  actionable: Boolean,
  category: String,
  tags: [String],
  expiresAt: Date
}
```

## Features

### Risk Analysis
- Automatic risk scoring based on violation patterns
- Geographic hotspot identification
- Time-based pattern analysis
- Severity correlation analysis

### AI Insights
- OpenAI-powered analysis
- Automated insight generation
- Pattern recognition
- Predictive analytics

### Analytics
- Real-time statistics
- Historical trend analysis
- Comprehensive reporting
- Data visualization support

## Security

- Helmet.js for security headers
- Rate limiting to prevent abuse
- Input validation with Joi
- CORS configuration
- Error handling and logging

## Deployment

### Environment Variables
Make sure to set the following environment variables in production:

```bash
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
OPENAI_API_KEY=your_production_openai_key
FRONTEND_URL=your_frontend_url
JWT_SECRET=your_jwt_secret
```

### Recommended Hosting
- **Render**: Easy Node.js deployment
- **Railway**: Modern deployment platform
- **Heroku**: Classic PaaS option
- **AWS EC2**: Full control option

## Monitoring

The server includes:
- Health check endpoint
- Error logging
- Performance monitoring ready
- Rate limiting metrics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License
