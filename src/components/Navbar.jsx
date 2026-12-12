import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { IconClose, IconMenu, IconSearch, IconUser } from './icons.jsx'

const links = [
  { label: 'Home', id: 'top' },
  { label: 'Services', id: 'services' },
  { label: 'Fleet', id: 'fleet' },
  { label: 'FAQ', id: 'faq' },
  { label: 'Contact', id: 'contact' },
]

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [term, setTerm] = useState('')
  const accountRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setAccountOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!accountOpen) return undefined
    const onClick = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [accountOpen])

  const goTo = (id) => {
    setMobileOpen(false)
    if (location.pathname === '/') {
      if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' })
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    navigate(id === 'top' ? '/' : `/#${id}`)
  }

  const submitSearch = (event) => {
    event.preventDefault()
    const query = term.trim()
    setMobileOpen(false)
    navigate(query ? `/fleet?q=${encodeURIComponent(query)}` : '/fleet')
  }

  const handleLogout = async () => {
    setAccountOpen(false)
    await logout()
    navigate('/')
  }

  const searchField = (autoFocus = false) => (
    <form className="nav-search mobile-search" onSubmit={submitSearch} role="search">
      <IconSearch width={16} height={16} />
      <input
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Search cars"
        aria-label="Search vehicles"
        autoFocus={autoFocus}
      />
    </form>
  )

  return (
    <div className={`nav-shell ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="nav container" aria-label="Main">
        <Link to="/" className="nav-logo" onClick={() => setMobileOpen(false)}>
          rRW
        </Link>

        <div className="nav-links">
          {links.map((link) => (
            <button key={link.id} type="button" className="nav-link" onClick={() => goTo(link.id)}>
              {link.label}
            </button>
          ))}
        </div>

        {searchField()}

        {user ? (
          <div className="nav-user-wrap" ref={accountRef}>
            <button
              type="button"
              className="nav-user"
              aria-label="Account menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
            >
              <span className="initials">{initials(user.name)}</span>
            </button>
            {accountOpen && (
              <div className="user-menu">
                <div className="user-menu-email">{user.email}</div>
                <button type="button" className="user-menu-item" onClick={handleLogout}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="nav-user" aria-label="Sign in">
            <IconUser width={19} height={19} />
          </Link>
        )}

        <button
          type="button"
          className="nav-toggle"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <IconClose width={20} height={20} /> : <IconMenu width={20} height={20} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="mobile-menu container">
          <div className="mobile-links">
            {links.map((link) => (
              <button key={link.id} type="button" className="mobile-link" onClick={() => goTo(link.id)}>
                {link.label}
              </button>
            ))}
            <Link to="/fleet" className="mobile-link" onClick={() => setMobileOpen(false)}>
              All vehicles
            </Link>
            {user ? (
              <button type="button" className="mobile-link" onClick={handleLogout}>
                Sign out
              </button>
            ) : (
              <Link to="/login" className="mobile-link" onClick={() => setMobileOpen(false)}>
                Sign in
              </Link>
            )}
          </div>
          {searchField()}
        </div>
      )}
    </div>
  )
}
