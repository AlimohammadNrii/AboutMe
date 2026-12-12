import { Link } from 'react-router-dom'
import { money } from '../lib/format.js'
import { IconFuel, IconGear, IconSeat } from './icons.jsx'

export default function VehicleCard({ vehicle, onBook, highlight = false }) {
  return (
    <article className={`car-card ${highlight ? 'is-featured' : ''}`}>
      <div className="car-card-top">
        <Link to={`/vehicles/${vehicle.slug}`} className="car-name">
          {vehicle.name}
        </Link>
        {vehicle.badge && <span className="car-badge">{vehicle.badge}</span>}
      </div>

      <Link to={`/vehicles/${vehicle.slug}`} className="car-image" aria-label={`View ${vehicle.name}`}>
        <img src={vehicle.image} alt={vehicle.name} loading="lazy" />
      </Link>

      <div className="car-meta">
        <span>
          <IconSeat width={14} height={14} /> {vehicle.seats} seats
        </span>
        <span>
          <IconGear width={14} height={14} /> {vehicle.transmission}
        </span>
        <span>
          <IconFuel width={14} height={14} /> {vehicle.fuel}
        </span>
      </div>

      <div className="car-foot">
        <div className="car-price">
          {money(vehicle.price_per_day)}
          <span>/day</span>
        </div>
        <button type="button" className="btn-book" onClick={() => onBook(vehicle)}>
          Book Now
        </button>
      </div>
    </article>
  )
}
