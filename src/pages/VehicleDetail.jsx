import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { IconArrowRight, IconCalendar, IconFuel, IconGauge, IconGear, IconSeat } from '../components/icons.jsx'
import { api } from '../lib/api.js'
import { money, rentalDays, today, tomorrow } from '../lib/format.js'

export default function VehicleDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState(0)
  const [pickupDate, setPickupDate] = useState(today())
  const [returnDate, setReturnDate] = useState(tomorrow())
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let current = true
    setLoading(true)
    api
      .vehicle(slug)
      .then((data) => {
        if (!current) return
        setVehicle(data.vehicle)
        setActive(0)
        setError('')
      })
      .catch((err) => {
        if (current) setError(err.message)
      })
      .finally(() => {
        if (current) setLoading(false)
      })
    return () => {
      current = false
    }
  }, [slug])

  if (loading) {
    return (
      <main className="page">
        <div className="container detail-grid">
          <div className="skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 26 }} />
          <div className="skeleton" style={{ height: 380, borderRadius: 26 }} />
        </div>
      </main>
    )
  }

  if (error || !vehicle) {
    return (
      <main className="page">
        <div className="container">
          <div className="empty">
            <h3>We couldn’t find that car</h3>
            <p>{error || 'It may have been removed from the fleet.'}</p>
            <Link to="/fleet" className="btn btn-dark btn-sm">
              Browse the fleet
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const images = vehicle.gallery?.length ? vehicle.gallery : [vehicle.image]
  const days = rentalDays(pickupDate, returnDate)
  const total = days * vehicle.price_per_day

  const specs = [
    { Icon: IconSeat, label: 'Passengers', value: `${vehicle.seats} seats` },
    { Icon: IconGear, label: 'Transmission', value: vehicle.transmission },
    { Icon: IconFuel, label: 'Fuel', value: vehicle.fuel },
    { Icon: IconCalendar, label: 'Model year', value: vehicle.year },
    { Icon: IconGauge, label: 'Category', value: vehicle.category },
    { Icon: IconSeat, label: 'Brand', value: vehicle.brand },
  ]

  const book = () => {
    if (days < 1) {
      setFormError('The return date must be after the pick-up date.')
      return
    }
    navigate(`/booking?vehicle=${vehicle.slug}&pickup=${pickupDate}&return=${returnDate}`)
  }

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="detail-brand">
              {vehicle.brand} · {vehicle.category}
            </p>
            <h1 className="detail-title">{vehicle.name}</h1>
          </div>
          <Link to="/fleet" className="btn btn-ghost btn-sm">
            Back to fleet
          </Link>
        </div>

        <div className="detail-grid">
          <div>
            <div className="gallery-main">
              <img key={images[active]} src={images[active]} alt={`${vehicle.name} view ${active + 1}`} />
            </div>
            {images.length > 1 && (
              <div className="gallery-thumbs">
                {images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    className={`gallery-thumb ${index === active ? 'is-active' : ''}`}
                    onClick={() => setActive(index)}
                    aria-label={`Show view ${index + 1}`}
                  >
                    <img src={image} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="detail-price">
              {money(vehicle.price_per_day)}
              <span>per day</span>
            </div>
            <p className="detail-desc">{vehicle.description}</p>

            <div className="spec-grid">
              {specs.map(({ Icon, label, value }) => (
                <div key={label} className="spec">
                  <Icon width={19} height={19} />
                  <div>
                    <small>{label}</small>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <div className="booking-panel" style={{ marginTop: 24 }}>
              <h2 className="booking-panel-title">Check availability</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label className="label" htmlFor="detail-pickup">
                    Pick up date
                  </label>
                  <input
                    id="detail-pickup"
                    className="input"
                    type="date"
                    min={today()}
                    value={pickupDate}
                    onChange={(event) => {
                      setPickupDate(event.target.value)
                      setFormError('')
                    }}
                  />
                </div>
                <div className="form-field">
                  <label className="label" htmlFor="detail-return">
                    Return date
                  </label>
                  <input
                    id="detail-return"
                    className="input"
                    type="date"
                    min={pickupDate || today()}
                    value={returnDate}
                    onChange={(event) => {
                      setReturnDate(event.target.value)
                      setFormError('')
                    }}
                  />
                </div>
              </div>

              <div className="panel-total">
                <span>
                  {days} {days === 1 ? 'day' : 'days'} × {money(vehicle.price_per_day)}
                </span>
                <strong>{money(total)}</strong>
              </div>

              {formError && <p className="form-error" style={{ marginBottom: 12 }}>{formError}</p>}

              <button type="button" className="btn btn-primary btn-block" onClick={book}>
                Book Now <IconArrowRight width={16} height={16} />
              </button>

              <ul style={{ marginTop: 18, display: 'grid', gap: 8 }}>
                {[
                  'Third-party insurance included',
                  '250 km included per rental day',
                  'Free cancellation up to 72 hours before pick-up',
                  'Delivered to your address or the airport',
                ].map((item) => (
                  <li key={item} style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
