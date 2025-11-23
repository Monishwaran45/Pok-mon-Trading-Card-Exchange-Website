import { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'

interface LayoutProps {
  children: ReactNode
  isAuthenticated?: boolean
  onSearch?: (query: string) => void
}

export default function Layout({ children, isAuthenticated = false, onSearch }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header isAuthenticated={isAuthenticated} onSearch={onSearch} />
      <main id="main-content" className="flex-1" role="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
