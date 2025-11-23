import { BrowserRouter } from 'react-router-dom'
import Layout from './components/layout/Layout'
import AppRoutes from './routes'
import { useAuthStore } from './store/authStore'

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const handleSearch = (query: string) => {
    console.log('Search query:', query)
    // Search functionality will be implemented later
  }

  return (
    <BrowserRouter>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Layout isAuthenticated={isAuthenticated} onSearch={handleSearch}>
        <AppRoutes isAuthenticated={isAuthenticated} />
      </Layout>
    </BrowserRouter>
  )
}

export default App
