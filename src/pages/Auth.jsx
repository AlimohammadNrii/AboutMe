import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { isEmail } from '../lib/format.js'

export default function Auth() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, login, register } = useAuth()
  const next = searchParams.get('next') || '/'

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) navigate(next, { replace: true })
  }, [user, next, navigate])

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const switchMode = (value) => {
    setMode(value)
    setErrors({})
    setMessage('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (mode === 'register' && form.name.trim().length < 2) nextErrors.name = 'Enter your full name.'
    if (!isEmail(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (form.password.length < (mode === 'register' ? 8 : 1)) {
      nextErrors.password = mode === 'register' ? 'Use at least 8 characters.' : 'Enter your password.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setMessage('')
    try {
      if (mode === 'login') await login({ email: form.email.trim(), password: form.password })
      else await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
    } catch (error) {
      setMessage(error.message)
      if (error.errors) setErrors(error.errors)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="container">
        <div className="auth-layout">
          <div className="auth-visual">
            <img src="/images/hero.jpg" alt="White Mercedes-Benz sedan in front of a glass building" />
            <div className="auth-visual-copy">
              <h2>Your next car is waiting</h2>
              <p>
                Save your details once and every booking takes seconds. Members get priority pick-up and
                exclusive rates on the S-Class and 911.
              </p>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Account">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Create account
              </button>
            </div>

            <h1 className="page-title" style={{ fontSize: 'clamp(26px, 3vw, 34px)' }}>
              {mode === 'login' ? 'Welcome back' : 'Join rRW'}
            </h1>
            <p className="page-sub" style={{ marginBottom: 22 }}>
              {mode === 'login'
                ? 'Sign in to book faster and keep your rental history in one place.'
                : 'Create an account to save your driver details and see your bookings.'}
            </p>

            {message && <div className="alert alert-error" style={{ marginBottom: 16 }}>{message}</div>}

            <form className="auth-form" onSubmit={submit} noValidate>
              {mode === 'register' && (
                <div className="form-field">
                  <label className="label" htmlFor="auth-name">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    className={`input ${errors.name ? 'has-error' : ''}`}
                    value={form.name}
                    onChange={set('name')}
                    autoComplete="name"
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>
              )}

              <div className="form-field">
                <label className="label" htmlFor="auth-email">
                  Email
                </label>
                <input
                  id="auth-email"
                  className={`input ${errors.email ? 'has-error' : ''}`}
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  autoComplete="email"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="label" htmlFor="auth-password">
                  Password
                </label>
                <input
                  id="auth-password"
                  className={`input ${errors.password ? 'has-error' : ''}`}
                  type="password"
                  value={form.password}
                  onChange={set('password')}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? <span className="spinner" /> : mode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            <p className="auth-foot">
              {mode === 'login' ? 'New to rRW? ' : 'Already have an account? '}
              <button type="button" onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
                {mode === 'login' ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
