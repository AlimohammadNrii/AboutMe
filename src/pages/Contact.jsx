import { useState } from 'react'
import { IconClock, IconMail, IconPhone, IconPin } from '../components/icons.jsx'
import { api } from '../lib/api.js'
import { isEmail } from '../lib/format.js'

const subjects = [
  'Booking a vehicle',
  'Existing reservation',
  'Corporate & long term rental',
  'Partnership',
  'Something else',
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your full name.'
    if (!isEmail(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!form.subject) nextErrors.subject = 'Choose a subject.'
    if (form.message.trim().length < 10) nextErrors.message = 'Tell us a little more (10 characters minimum).'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setStatus('loading')
    setFeedback('')
    try {
      const data = await api.contact({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject,
        message: form.message.trim(),
      })
      setStatus('success')
      setFeedback(data.message || 'Thanks — we’ll be in touch shortly.')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (error) {
      setStatus('error')
      setFeedback(error.message)
      if (error.errors) setErrors(error.errors)
    }
  }

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1 className="page-title">Contact us</h1>
            <p className="page-sub">
              Questions about a booking, a corporate account or a route we don’t list yet? Write to us and a
              real person answers within one business day.
            </p>
          </div>
        </div>

        <div className="contact-layout">
          <form className="contact-form" onSubmit={submit} noValidate>
            {feedback && (
              <div className={`alert ${status === 'error' ? 'alert-error' : 'alert-success'}`}>{feedback}</div>
            )}

            <div className="form-grid">
              <div className="form-field">
                <label className="label" htmlFor="contact-name">
                  Full name
                </label>
                <input
                  id="contact-name"
                  className={`input ${errors.name ? 'has-error' : ''}`}
                  value={form.name}
                  onChange={set('name')}
                  autoComplete="name"
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-field">
                <label className="label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  className={`input ${errors.email ? 'has-error' : ''}`}
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  autoComplete="email"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-field span-2">
                <label className="label" htmlFor="contact-subject">
                  Subject
                </label>
                <select
                  id="contact-subject"
                  className={`select ${errors.subject ? 'has-error' : ''}`}
                  value={form.subject}
                  onChange={set('subject')}
                >
                  <option value="">Choose a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
                {errors.subject && <span className="form-error">{errors.subject}</span>}
              </div>
              <div className="form-field span-2">
                <label className="label" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  className={`textarea ${errors.message ? 'has-error' : ''}`}
                  value={form.message}
                  onChange={set('message')}
                  placeholder="Tell us what you need"
                />
                {errors.message && <span className="form-error">{errors.message}</span>}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
              {status === 'loading' ? <span className="spinner" /> : 'Send message'}
            </button>
          </form>

          <div className="contact-info">
            <div className="info-card">
              <IconPhone width={20} height={20} />
              <div>
                <h4>Reservations</h4>
                <a href="tel:+12125550188">+1 (212) 555-0188</a>
                <p>Every day, 08:00 – 22:00</p>
              </div>
            </div>
            <div className="info-card">
              <IconMail width={20} height={20} />
              <div>
                <h4>Email</h4>
                <a href="mailto:hello@rrw.example">hello@rrw.example</a>
                <p>Replies within one business day</p>
              </div>
            </div>
            <div className="info-card">
              <IconPin width={20} height={20} />
              <div>
                <h4>Showroom</h4>
                <p>44 Hudson Street, New York</p>
                <p>Pick-up and return by appointment</p>
              </div>
            </div>
            <div className="info-card">
              <IconClock width={20} height={20} />
              <div>
                <h4>Airport desk</h4>
                <p>JFK Terminal 4 arrivals hall</p>
                <p>Open 24 hours</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
