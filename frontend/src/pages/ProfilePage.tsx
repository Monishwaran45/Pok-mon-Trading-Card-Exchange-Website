import { useAuthStore } from '../store/authStore'
import { UserProfile } from '../components/profile'
import { Navigate } from 'react-router-dom'

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const profileData = {
    id: user.id,
    username: user.username,
    email: user.email,
    profilePicture: user.profilePicture,
    bio: '',
    isVerified: user.isVerified,
    rating: 0,
    totalTrades: 0,
    createdAt: new Date().toISOString()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <UserProfile user={profileData} isOwnProfile={true} />
    </div>
  )
}
