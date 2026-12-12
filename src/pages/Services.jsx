import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import { IconArrowRight } from '../components/icons.jsx'

const services = [
  {
    id: 'intercity',
    title: 'Intercity rides',
    text: 'Point-to-point journeys between cities with a professional driver, fixed price and tolls included. Book a one-way or a return with the same car.',
  },
  {
    id: 'limousine',
    title: 'Limousine service',
    text: 'Long-wheelbase S-Class with a uniformed chauffeur for weddings, galas and client visits. Champagne and a red-carpet arrival on request.',
  },
  {
    id: 'chauffeur',
    title: 'Chauffeur service',
    text: 'Hourly hire with a driver who knows the city. Keep the car for the afternoon, the evening, or the whole day — you set the pace.',
  },
  {
    id: 'private',
    title: 'Private car service',
    text: 'A dedicated car and driver on retainer for the week. Ideal for visiting executives and production crews who need to move fast.',
  },
  {
    id: 'airport',
    title: 'Airport transfer',
    text: 'Meet-and-greet at arrivals, flight tracking, sixty minutes of free waiting time and luggage help — from JFK, LGA, EWR and private terminals.',
  },
]

const routes = [
  { name: 'East Hampton — New York', note: '≈ 2h 30m · from $340' },
  { name: 'New York — Washington', note: '≈ 4h 15m · from $520' },
  { name: 'New York — Philadelphia', note: '≈ 2h 00m · from $290' },
  { name: 'Abu Dhabi — Dubai', note: '≈ 1h 40m · from $210' },
  { name: 'London — Birmingham', note: '≈ 2h 20m · from $260' },
]

export default function Services() {
  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1 className="page-title">Services</h1>
            <p className="page-sub">
              Self-drive rentals, chauffeur hire and intercity transfers — one fleet, one standard of care.
            </p>
          </div>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={index * 60}>
              <section className="service-card" id={service.id}>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <Link to="/fleet" className="btn btn-ghost btn-sm">
                  Browse cars <IconArrowRight width={15} height={15} />
                </Link>
              </section>
            </Reveal>
          ))}
        </div>

        <section id="routes" style={{ marginTop: 48 }}>
          <h2 className="section-title" style={{ fontSize: 'clamp(24px, 3vw, 34px)', marginBottom: 8 }}>
            Popular intercity routes
          </h2>
          <p className="page-sub" style={{ marginBottom: 20 }}>
            Fixed prices, tolls and driver included. Ask us for any route not listed here.
          </p>
          <div className="route-list">
            {routes.map((route) => (
              <Link key={route.name} to="/contact" className="route-item">
                <strong>{route.name}</strong>
                <span>{route.note}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
