import { Routes, Route } from 'react-router-dom'
import HomePage from '../pages/HomePage'
import BrowsePage from '../pages/BrowsePage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ProfilePage from '../pages/ProfilePage'
import ProfileEditPage from '../pages/ProfileEditPage'
import AnalyticsPage from '../pages/AnalyticsPage'
import SellPage from '../pages/SellPage'
import TradePage from '../pages/TradePage'
import CommunityPage from '../pages/CommunityPage'
import WishlistPage from '../pages/WishlistPage'
import MessagesPage from '../pages/MessagesPage'
import ProtectedRoute from './ProtectedRoute'

interface AppRoutesProps {
  isAuthenticated: boolean
}

export default function AppRoutes({ isAuthenticated }: AppRoutesProps) {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/browse" element={<BrowsePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Protected Routes */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile/edit"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <ProfileEditPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/wishlist"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <WishlistPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <MessagesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sell"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <SellPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trade"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <TradePage />
          </ProtectedRoute>
        }
      />
      <Route path="/community" element={<CommunityPage />} />
      <Route
        path="/analytics/:userId"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <AnalyticsPage />
          </ProtectedRoute>
        }
      />
      
      {/* Catch all */}
      <Route path="*" element={<div className="text-center py-8">404 - Page Not Found</div>} />
    </Routes>
  )
}
