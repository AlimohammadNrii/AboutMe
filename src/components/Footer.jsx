import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { isEmail } from '../lib/format.js'
import { IconArrowRight, IconFacebook, IconInstagram, IconLinkedin, IconX, IconYoutube } from './icons.jsx'

const cities = ['New York', 'London', 'Berlin', 'Los Angeles', 'Paris']

const explore = [
  { label: 'Intercity rides', href: '/services#intercity' },
  { label: 'Limousine service', href: '/services#limousine' },
  { label: 'Chauffeur service', href: '/services#chauffeur' },
  { label: 'Private car service', href: '/services#private' },
  { label: 'Airport transfer', href: '/services#airport' },
]

const routes = [
  'East Hampton - New York',
  'New York - Washington',
  'New York - Philadelphia',
  'Abu Dhabi - Dubai',
  'London - Birmingham',
]

const socials = [
  { label: 'YouTube', href: 'https://www.youtube.com/', Icon: IconYoutube },
  { label: 'Facebook', href: 'https://www.facebook.com/', Icon: IconFacebook },
  { label: 'X', href: 'https://x.com/', Icon: IconX },
  { label: 'Instagram', href: 'https://www.instagram.com/', Icon: IconInstagram },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/', Icon: IconLinkedin },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!isEmail(email)) {
      setStatus('error')
      setMessage('Enter a valid email address.')
      return
    }
    setStatus('loading')
    try {
      const data = await api.newsletter(email.trim())
      setStatus('success')
      setMessage(data.message || 'You are on the list.')
      setEmail('')
    } catch (error) {
      setStatus('error')
      setMessage(error.message)
    }
  }

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo">rRW</div>
            <p className="footer-note">
              Premium car rental in the city. Simple search, verified vehicles and pick-up points close to
              wherever you are.
            </p>
            <p className="newsletter-label">Subscribe to the newsletter</p>
            <form className="newsletter" onSubmit={submit} noValidate>
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (status !== 'idle') {
                    setStatus('idle')
                    setMessage('')
                  }
                }}
                placeholder="Your email address"
                aria-label="Email address for newsletter"
                aria-invalid={status === 'error'}
              />
              <button type="submit" aria-label="Subscribe" disabled={status === 'loading'}>
                <IconArrowRight width={17} height={17} />
              </button>
            </form>
            {message && (
              <p className={`newsletter-msg ${status === 'error' ? 'is-error' : 'is-success'}`}>{message}</p>
            )}
          </div>

          <div>
            <h3 className="footer-title">Top cities</h3>
            <ul>
              {cities.map((city) => (
                <li key={city}>
                  <Link className="footer-link" to={`/fleet?q=${encodeURIComponent(city)}`}>
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-title">Explore</h3>
            <ul>
              {explore.map((item) => (
                <li key={item.label}>
                  <Link className="footer-link" to={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-title">Intercity rides</h3>
            <ul>
              {routes.map((route) => (
                <li key={route}>
                  <Link className="footer-link" to="/services#routes">
                    {route}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-copy">© 2026 rRW.</span>
          <nav className="footer-legal" aria-label="Legal">
            <Link to="/legal#terms">Terms</Link>
            <Link to="/legal#privacy">Privacy policy</Link>
            <Link to="/legal#notice">Legal notice</Link>
            <Link to="/legal#accessibility">Accessibility</Link>
          </nav>
          <div className="socials">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                className="social"
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
              >
                <Icon width={17} height={17} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
