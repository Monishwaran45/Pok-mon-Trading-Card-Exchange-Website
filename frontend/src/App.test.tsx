import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders the welcome message', () => {
    render(<App />)
    expect(screen.getByText(/Welcome to Pokémon TCG Exchange/i)).toBeInTheDocument()
  })

  it('renders the marketplace description', () => {
    render(<App />)
    expect(screen.getByText(/Your trusted marketplace for Pokémon trading cards/i)).toBeInTheDocument()
  })

  it('renders call-to-action buttons', () => {
    render(<App />)
    expect(screen.getByText('Browse Cards')).toBeInTheDocument()
    expect(screen.getByText('Get Started')).toBeInTheDocument()
  })
})
