import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { IconArrowRight, IconCheck } from '../components/icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { formatDate, isEmail, money, rentalDays, today, tomorrow } from '../lib/format.js'

const emptyForm = {
  pickupAddress: '',
  dropoffAddress: '',
  pickupDate: '',
  pickupTime: '10:00',
  returnDate: '',
  returnTime: '10:00',
  name: '',
  email: '',
  phone: '',
}

export default function Booking() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const slug = searchParams.get('vehicle')

  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  useEffect(() => {
    let saved = {}
    try {
      saved = JSON.parse(sessionStorage.getItem('rrw:search') || '{}')
    } catch {
      saved = {}
    }
    setForm({
      ...emptyForm,
      pickupAddress: saved.pickup || '',
      dropoffAddress: saved.dropoff || '',
      pickupDate: searchParams.get('pickup') || saved.date || today(),
      returnDate: searchParams.get('return') || tomorrow(),
      pickupTime: saved.time || '10:00',
      returnTime: saved.time || '10:00',
    })
  }, [])

  useEffect(() => {
    if (!user) return
    setForm((current) => ({
      ...current,
      name: current.name || user.name || '',
      email: current.email || user.email || '',
    }))
  }, [user])

  useEffect(() => {
    if (!slug) {
      setLoadError('Choose a car to start your booking.')
      setLoading(false)
      return
    }
    let current = true
    api
      .vehicle(slug)
      .then((data) => {
        if (current) setVehicle(data.vehicle)
      })
      .catch((err) => {
        if (current) setLoadError(err.message)
      })
      .finally(() => {
        if (current) setLoading(false)
      })
    return () => {
      current = false
    }
  }, [slug])

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const days = rentalDays(`${form.pickupDate}T${form.pickupTime}`, `${form.returnDate}T${form.returnTime}`)
  const total = vehicle ? days * vehicle.price_per_day : 0

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.pickupAddress.trim()) nextErrors.pickupAddress = 'Enter a pick-up address.'
    if (!form.dropoffAddress.trim()) nextErrors.dropoffAddress = 'Enter a drop-off address.'
    if (!form.pickupDate) nextErrors.pickupDate = 'Choose a pick-up date.'
    if (!form.returnDate) nextErrors.returnDate = 'Choose a return date.'
    if (days < 1) nextErrors.returnDate = 'The return date must be after the pick-up date.'
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your full name.'
    if (!isEmail(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (form.phone && form.phone.replace(/\D/g, '').length < 6) nextErrors.phone = 'Enter a valid phone number.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    setSubmitError('')
    try {
      const data = await api.createBooking({
        vehicleId: vehicle.id,
        pickupAddress: form.pickupAddress.trim(),
        dropoffAddress: form.dropoffAddress.trim(),
        pickupAt: new Date(`${form.pickupDate}T${form.pickupTime}`).toISOString(),
        returnAt: new Date(`${form.returnDate}T${form.returnTime}`).toISOString(),
        customerName: form.name.trim(),
        customerEmail: form.email.trim(),
        customerPhone: form.phone.trim(),
      })
      setConfirmation(data.booking)
      sessionStorage.removeItem('rrw:search')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setSubmitError(error.message)
      if (error.errors) setErrors((current) => ({ ...current, ...error.errors }))
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <main className="page">
        <div className="container">
          <div className="confirm">
            <div className="confirm-icon">
              <IconCheck width={26} height={26} />
            </div>
            <h1>Your car is reserved</h1>
            <p className="page-sub" style={{ margin: '10px auto 0' }}>
              We’ve sent the details to {confirmation.customer_email}. Our team will confirm the hand-over
              address by email within one business day.
            </p>
            <span className="confirm-ref">{confirmation.reference}</span>

            <div className="confirm-lines">
              <div className="summary-row">
                <span>Vehicle</span>
                <strong>{confirmation.vehicle?.name || vehicle?.name}</strong>
              </div>
              <div className="summary-row">
                <span>Pick up</span>
                <strong>
                  {formatDate(confirmation.pickup_at)} · {confirmation.pickup_address}
                </strong>
              </div>
              <div className="summary-row">
                <span>Return</span>
                <strong>
                  {formatDate(confirmation.return_at)} · {confirmation.dropoff_address}
                </strong>
              </div>
              <div className="summary-row">
                <span>Duration</span>
                <strong>
                  {confirmation.days} {confirmation.days === 1 ? 'day' : 'days'}
                </strong>
              </div>
              <div className="summary-total">
                <span>Estimated total</span>
                <strong>{money(confirmation.total)}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <Link to="/" className="btn btn-ghost">
                Back to home
              </Link>
              <Link to="/fleet" className="btn btn-primary">
                Browse the fleet <IconArrowRight width={16} height={16} />
              </Link>
            </div>
            <p className="auth-foot">Payment is taken at pick-up — nothing has been charged yet.</p>
          </div>
        </div>
      </main>
    )
  }

  if (loading) {
    return (
      <main className="page">
        <div className="container booking-layout">
          <div className="skeleton" style={{ height: 520, borderRadius: 26 }} />
          <div className="skeleton" style={{ height: 320, borderRadius: 18 }} />
        </div>
      </main>
    )
  }

  if (loadError || !vehicle) {
    return (
      <main className="page">
        <div className="container">
          <div className="empty">
            <h3>Nothing to book yet</h3>
            <p>{loadError || 'Pick a car from the fleet to start a booking.'}</p>
            <Link to="/fleet" className="btn btn-dark btn-sm">
              Browse the fleet
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1 className="page-title">Complete your booking</h1>
            <p className="page-sub">Tell us where and when. You pay at pick-up, not online.</p>
          </div>
        </div>

        <div className="booking-layout">
          <form className="booking-form" onSubmit={submit} noValidate>
            {submitError && <div className="alert alert-error">{submitError}</div>}

            <div>
              <h2 className="booking-panel-title">Rental details</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="label" htmlFor="pickupAddress">
                    Pick up address
                  </label>
                  <input
                    id="pickupAddress"
                    className={`input ${errors.pickupAddress ? 'has-error' : ''}`}
                    value={form.pickupAddress}
                    onChange={set('pickupAddress')}
                    placeholder="Address, airport or hotel"
                  />
                  {errors.pickupAddress && <span className="form-error">{errors.pickupAddress}</span>}
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="dropoffAddress">
                    Drop off address
                  </label>
                  <input
                    id="dropoffAddress"
                    className={`input ${errors.dropoffAddress ? 'has-error' : ''}`}
                    value={form.dropoffAddress}
                    onChange={set('dropoffAddress')}
                    placeholder="Address, airport or hotel"
                  />
                  {errors.dropoffAddress && <span className="form-error">{errors.dropoffAddress}</span>}
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="pickupDate">
                    Pick up date
                  </label>
                  <input
                    id="pickupDate"
                    className={`input ${errors.pickupDate ? 'has-error' : ''}`}
                    type="date"
                    min={today()}
                    value={form.pickupDate}
                    onChange={set('pickupDate')}
                  />
                  {errors.pickupDate && <span className="form-error">{errors.pickupDate}</span>}
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="pickupTime">
                    Pick up time
                  </label>
                  <input
                    id="pickupTime"
                    className="input"
                    type="time"
                    value={form.pickupTime}
                    onChange={set('pickupTime')}
                  />
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="returnDate">
                    Return date
                  </label>
                  <input
                    id="returnDate"
                    className={`input ${errors.returnDate ? 'has-error' : ''}`}
                    type="date"
                    min={form.pickupDate || today()}
                    value={form.returnDate}
                    onChange={set('returnDate')}
                  />
                  {errors.returnDate && <span className="form-error">{errors.returnDate}</span>}
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="returnTime">
                    Return time
                  </label>
                  <input
                    id="returnTime"
                    className="input"
                    type="time"
                    value={form.returnTime}
                    onChange={set('returnTime')}
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="booking-panel-title">Driver details</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="label" htmlFor="name">
                    Full name
                  </label>
                  <input
                    id="name"
                    className={`input ${errors.name ? 'has-error' : ''}`}
                    value={form.name}
                    onChange={set('name')}
                    autoComplete="name"
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    className={`input ${errors.email ? 'has-error' : ''}`}
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    autoComplete="email"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>
                <div className="form-field span-2">
                  <label className="label" htmlFor="phone">
                    Phone (optional)
                  </label>
                  <input
                    id="phone"
                    className={`input ${errors.phone ? 'has-error' : ''}`}
                    value={form.phone}
                    onChange={set('phone')}
                    autoComplete="tel"
                  />
                  {errors.phone && <span className="form-error">{errors.phone}</span>}
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" /> Confirming
                </>
              ) : (
                <>Confirm booking · {money(total)}</>
              )}
            </button>
          </form>

          <aside className="booking-summary">
            <div className="summary-vehicle">
              <img src={vehicle.image} alt={vehicle.name} />
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.02em' }}>{vehicle.name}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                  {money(vehicle.price_per_day)} per day
                </p>
              </div>
            </div>

            <div className="summary-row">
              <span>Pick up</span>
              <strong>
                {formatDate(form.pickupDate)} · {form.pickupTime}
              </strong>
            </div>
            <div className="summary-row">
              <span>Return</span>
              <strong>
                {formatDate(form.returnDate)} · {form.returnTime}
              </strong>
            </div>
            <div className="summary-row">
              <span>Duration</span>
              <strong>
                {days} {days === 1 ? 'day' : 'days'}
              </strong>
            </div>
            <div className="summary-row">
              <span>Daily rate</span>
              <strong>{money(vehicle.price_per_day)}</strong>
            </div>

            <div className="summary-total">
              <span>Estimated total</span>
              <strong>{money(total)}</strong>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>
              Insurance and 250 km per day are included. Fuel is charged only if the car is returned lower
              than collected.
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}
