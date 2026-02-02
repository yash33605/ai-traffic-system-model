# AI Smart Traffic Violation & Risk Analysis System - Frontend

## Overview

This is the frontend application for the AI Smart Traffic Violation & Risk Analysis System. It provides a modern, responsive dashboard for visualizing traffic violations, analyzing risks, and viewing AI-powered insights.

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Axios** - HTTP client

## Features

### Dashboard
- Real-time statistics cards
- Interactive charts and graphs
- Risk area visualization
- AI insights panel
- Recent violations list

### Data Visualization
- Violations by hour (bar chart)
- Violations by type (pie chart)
- Risk level indicators
- Trend analysis

### Responsive Design
- Mobile-friendly interface
- Adaptive layouts
- Touch-friendly interactions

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
- `VITE_API_URL`: Backend API URL

4. Start the development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.tsx   # Main dashboard
│   ├── StatsCard.tsx   # Statistics cards
│   ├── ViolationsChart.tsx  # Charts component
│   ├── RiskMap.tsx     # Risk visualization
│   ├── InsightsPanel.tsx    # AI insights
│   └── ViolationsList.tsx   # Violations table
├── services/           # API services
│   └── api.ts         # API client
├── types/             # TypeScript types
│   └── index.ts       # Type definitions
├── utils/             # Utility functions
├── App.tsx            # Main App component
├── main.tsx           # Entry point
└── index.css          # Global styles
```

## Components

### Dashboard
The main dashboard component that orchestrates all other components and fetches data from the backend.

### StatsCard
Reusable component for displaying statistics with icons and colors.

### ViolationsChart
Interactive charts using Recharts for visualizing violation patterns.

### RiskMap
Component for displaying high-risk areas with detailed information.

### InsightsPanel
Panel for displaying AI-generated insights with confidence scores.

### ViolationsList
List component for showing recent violations with filtering options.

## API Integration

The frontend communicates with the backend through a centralized API service (`src/services/api.ts`). All API calls are:

- Type-safe with TypeScript
- Error-handled
- Configurable with environment variables

## Styling

The application uses Tailwind CSS for styling:
- Utility-first approach
- Responsive design
- Consistent color scheme
- Dark mode ready (can be extended)

## State Management

Currently using React's built-in state management. Can be extended with:
- Redux Toolkit for complex state
- React Query for server state
- Context API for global state

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Other Platforms
The build output can be deployed to any static hosting service:
- Netlify
- AWS S3 + CloudFront
- GitHub Pages
- Firebase Hosting

## Environment Variables

```bash
VITE_API_URL=http://localhost:5000/api
VITE_MAP_API_KEY=your_map_api_key_here
VITE_APP_NAME=AI Traffic Violation System
VITE_APP_VERSION=1.0.0
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Lazy loading for components
- Optimized bundle size
- Code splitting
- Image optimization ready

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader support
- High contrast support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure TypeScript compilation
5. Test the changes
6. Submit a pull request

## License

MIT License
