import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { money, rentalDays, today, tomorrow } from '../lib/format.js'
import { IconClose } from './icons.jsx'

export default function BookingModal({ vehicle, onClose }) {
  const navigate = useNavigate()
  const [pickupDate, setPickupDate] = useState(today())
  const [returnDate, setReturnDate] = useState(tomorrow())
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const days = rentalDays(pickupDate, returnDate)
  const total = days * vehicle.price_per_day

  const submit = (event) => {
    event.preventDefault()
    if (days < 1) {
      setError('The return date must be after the pick-up date.')
      return
    }
    navigate(`/booking?vehicle=${vehicle.slug}&pickup=${pickupDate}&return=${returnDate}`)
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Book ${vehicle.name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              Reserve
            </p>
            <h2 className="section-title" style={{ fontSize: 24 }}>
              Book your {vehicle.name}
            </h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <IconClose width={18} height={18} />
          </button>
        </div>

        <div className="modal-vehicle">
          <img src={vehicle.image} alt={vehicle.name} />
          <div>
            <h3>{vehicle.name}</h3>
            <p>
              {money(vehicle.price_per_day)} per day · {vehicle.seats} seats · {vehicle.transmission}
            </p>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            <div className="form-field">
              <label className="label" htmlFor="modal-pickup">
                Pick up date
              </label>
              <input
                id="modal-pickup"
                className="input"
                type="date"
                min={today()}
                value={pickupDate}
                onChange={(event) => {
                  setPickupDate(event.target.value)
                  setError('')
                }}
              />
            </div>
            <div className="form-field">
              <label className="label" htmlFor="modal-return">
                Return date
              </label>
              <input
                id="modal-return"
                className="input"
                type="date"
                min={pickupDate || today()}
                value={returnDate}
                onChange={(event) => {
                  setReturnDate(event.target.value)
                  setError('')
                }}
              />
            </div>
          </div>

          {error && <p className="form-error" style={{ marginTop: 10 }}>{error}</p>}

          <div className="modal-total">
            <span>
              {days} {days === 1 ? 'day' : 'days'} × {money(vehicle.price_per_day)}
            </span>
            <strong>{money(total)}</strong>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Continue booking
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
