import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { today } from '../lib/format.js'
import { IconArrowRight, IconCalendar, IconClock, IconPin } from './icons.jsx'

const TABS = [
  { id: 'distance', label: 'Distance', note: 'Chauffeur driven, priced by the trip.' },
  { id: 'hourly', label: 'Hourly', note: 'A car and driver by the hour.' },
  { id: 'flat', label: 'Flat Rate', note: 'One flat price for the whole day.' },
]

export default function BookingSearch({ initial = {}, onSearch }) {
  const navigate = useNavigate()
  const uid = useId()
  const [tab, setTab] = useState(initial.tab || 'distance')
  const [pickup, setPickup] = useState(initial.pickup || '')
  const [dropoff, setDropoff] = useState(initial.dropoff || '')
  const [date, setDate] = useState(initial.date || today())
  const [time, setTime] = useState(initial.time || '10:00')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!pickup.trim()) nextErrors.pickup = 'Enter a pick-up address.'
    if (!dropoff.trim()) nextErrors.dropoff = 'Enter a drop-off address.'
    if (!date) nextErrors.date = 'Choose a date.'
    if (!time) nextErrors.time = 'Choose a time.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const start = new Date(`${date}T${time}`)
    const end = new Date(start.getTime() + (tab === 'hourly' ? 3 : 24) * 3600000)
    const params = {
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      date,
      time,
      tab,
      start: start.toISOString(),
      end: end.toISOString(),
    }

    try {
      sessionStorage.setItem('rrw:search', JSON.stringify(params))
    } catch {
      /* storage unavailable — the booking page still works with its own defaults */
    }

    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      if (onSearch) {
        onSearch(params)
        return
      }
      navigate(`/fleet?${new URLSearchParams(params).toString()}`)
    }, 500)
  }

  const activeNote = TABS.find((item) => item.id === tab)?.note

  return (
    <form className="search-card" onSubmit={submit} noValidate>
      <div className="search-tabs" role="tablist" aria-label="Booking type">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`search-tab ${tab === item.id ? 'is-active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="search-note">{activeNote}</p>

      <div className="search-fields">
        <div className="search-field">
          <label className="field-label" htmlFor={`${uid}-pickup`}>
            Pick up address
          </label>
          <div className="field-input">
            <IconPin width={16} height={16} />
            <input
              id={`${uid}-pickup`}
              name="pickup"
              value={pickup}
              onChange={(event) => {
                setPickup(event.target.value)
                setErrors((current) => ({ ...current, pickup: undefined }))
              }}
              placeholder="From: address, airport, hotel..."
              autoComplete="off"
            />
          </div>
          {errors.pickup && <span className="field-error">{errors.pickup}</span>}
        </div>

        <div className="search-field">
          <label className="field-label" htmlFor={`${uid}-dropoff`}>
            Drop off address
          </label>
          <div className="field-input">
            <IconPin width={16} height={16} />
            <input
              id={`${uid}-dropoff`}
              name="dropoff"
              value={dropoff}
              onChange={(event) => {
                setDropoff(event.target.value)
                setErrors((current) => ({ ...current, dropoff: undefined }))
              }}
              placeholder="From: address, airport, hotel..."
              autoComplete="off"
            />
          </div>
          {errors.dropoff && <span className="field-error">{errors.dropoff}</span>}
        </div>

        <div className="search-field">
          <label className="field-label" htmlFor={`${uid}-date`}>
            Pick up date
          </label>
          <div className="field-input">
            <IconCalendar width={16} height={16} />
            <input
              id={`${uid}-date`}
              name="pickupDate"
              type="date"
              value={date}
              min={today()}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          {errors.date && <span className="field-error">{errors.date}</span>}
        </div>

        <div className="search-field">
          <label className="field-label" htmlFor={`${uid}-time`}>
            Pick up time
          </label>
          <div className="field-input">
            <IconClock width={16} height={16} />
            <input
              id={`${uid}-time`}
              name="pickupTime"
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </div>
          {errors.time && <span className="field-error">{errors.time}</span>}
        </div>

        <button className="search-submit" type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Searching
            </>
          ) : (
            <>
              Search <IconArrowRight width={16} height={16} />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
