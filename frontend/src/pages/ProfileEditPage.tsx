import { useNavigate, Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { ProfileEditForm, ProfileFormData } from '../components/profile'

export default function ProfileEditPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const handleSave = async (data: ProfileFormData) => {
    // TODO: Implement API call to update profile
    console.log('Saving profile:', data)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Navigate back to profile
    navigate('/profile')
  }

  const handleCancel = () => {
    navigate('/profile')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <ProfileEditForm
        user={{
          username: user.username,
          email: user.email,
          bio: '',
          profilePicture: user.profilePicture
        }}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  )
}
