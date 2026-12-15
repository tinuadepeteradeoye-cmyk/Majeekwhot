import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Brand } from './Brand'

const navigation = [
  { label: 'Games', to: '/games' as const },
  { label: 'Tournaments', to: '/tournaments' as const },
  { label: 'Responsible play', to: '/responsible-gaming' as const },
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav
          aria-label="Main navigation"
          className={`primary-nav${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
        >
          {navigation.map((item) => (
            <Link
              activeProps={{ 'aria-current': 'page' }}
              className="nav-link"
              key={item.to}
              onClick={closeMenu}
              to={item.to}
            >
              {item.label}
            </Link>
          ))}
          <Link
            className="nav-link mobile-account-link"
            onClick={closeMenu}
            to="/dashboard"
          >
            Player hub
          </Link>
        </nav>
        <div className="header-actions">
          <Link className="button button-quiet" to="/login">
            Log in
          </Link>
          <Link className="button button-primary" to="/register">
            Join the table
          </Link>
          <button
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            aria-label={
              menuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="menu-toggle"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            type="button"
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
      </div>
    </header>
  )
}
