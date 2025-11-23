# Rating Analytics Dashboard

## Overview
The Rating Analytics component provides comprehensive visual analysis of user ratings and reviews using interactive charts and graphs.

## Features

### 📊 Charts & Visualizations

1. **Summary Cards**
   - Average Rating (out of 5.0)
   - Total Reviews count
   - 5-Star Review percentage

2. **Rating Distribution Bar Chart**
   - Shows count of reviews for each star rating (1-5)
   - Visual representation of rating spread

3. **Rating Trend Line Chart**
   - Displays rating trends over the last 30 days
   - Shows individual ratings and running average
   - Helps identify rating patterns over time

4. **Rating Breakdown Pie Chart**
   - Visual percentage breakdown of all ratings
   - Color-coded for easy interpretation

5. **Detailed Progress Bars**
   - Horizontal bars showing percentage for each rating
   - Exact counts and percentages displayed

## Usage

```tsx
import { RatingAnalytics } from '../components/analytics'

<RatingAnalytics
  reviews={reviews}
  averageRating={4.5}
  totalReviews={100}
/>
```

## Access

Navigate to `/analytics/:userId` to view analytics for any user.

Or click the "View Analytics" button on any user profile.

## Technologies

- **Recharts**: For creating responsive, interactive charts
- **React**: Component framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling

## Color Scheme

- 5 Stars: Red (#EE1515)
- 4 Stars: Light Red (#FF6B6B)
- 3 Stars: Yellow (#FFD93D)
- 2 Stars: Green (#6BCB77)
- 1 Star: Blue (#4D96FF)
