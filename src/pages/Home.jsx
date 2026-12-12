import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BookingModal from '../components/BookingModal.jsx'
import BookingSearch from '../components/BookingSearch.jsx'
import FaqAccordion from '../components/FaqAccordion.jsx'
import Reveal from '../components/Reveal.jsx'
import VehicleCard from '../components/VehicleCard.jsx'
import {
  IconArrowRight,
  IconArrowUpRight,
  IconClock,
  IconDiamond,
  IconNoFee,
  IconPhone,
} from '../components/icons.jsx'
import { homeFaqs } from '../data/faq.js'
import { api } from '../lib/api.js'

const benefits = [
  { Icon: IconPhone, text: 'Seamless booking' },
  { Icon: IconDiamond, text: 'Premium privileges for regular customers' },
  { Icon: IconClock, text: 'Change or cancel your booking up to 72 hours before the time of pickup.' },
  { Icon: IconNoFee, text: 'No recharging fees' },
]

export default function Home() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingVehicle, setBookingVehicle] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([api.categories(), api.vehicles({ featured: 'true', limit: 4 })])
      .then(([categoryData, vehicleData]) => {
        if (!active) return
        setCategories(categoryData.categories)
        setVehicles(vehicleData.vehicles)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <main>
      <section className="hero" id="top">
        <img
          className="hero-img"
          src="/images/hero.jpg"
          alt="White Mercedes-Benz luxury sedan parked in front of a glass building at dusk"
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <h1 className="hero-title">
            Premium car
            <br />
            rental
          </h1>
          <p className="hero-copy">
            We want you to have a stress-free rental experience, so we make it easy to hire a car — by
            providing simple search tools, customer reviews and plenty of pick-up locations across the city.
          </p>
        </div>
      </section>

      <div className="search-shell container">
        <BookingSearch />
      </div>

      <section className="section" id="fleet">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Brands</p>
              <h2 className="section-title">Car Category</h2>
            </div>
            <Link to="/fleet" className="section-link">
              All cars <IconArrowRight width={15} height={15} />
            </Link>
          </Reveal>

          <div className="cat-grid">
            {(loading ? Array.from({ length: 4 }) : categories).map((category, index) =>
              loading ? (
                <div key={index} className="skeleton" style={{ aspectRatio: '3 / 4', borderRadius: 20 }} />
              ) : (
                <Reveal key={category.slug} delay={index * 70}>
                  <Link
                    to={`/fleet?brand=${encodeURIComponent(category.name)}`}
                    className="cat-card"
                    aria-label={`Browse ${category.name}`}
                  >
                    <img className="cat-img" src={category.image} alt={category.name} loading="lazy" />
                    <span className="cat-name">{category.name}</span>
                    <span className="cat-arrow">
                      <IconArrowUpRight width={17} height={17} />
                    </span>
                  </Link>
                </Reveal>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="trending">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Handpicked</p>
              <h2 className="section-title">Trend vehicles</h2>
            </div>
            <Link to="/fleet" className="section-link">
              View all <IconArrowRight width={15} height={15} />
            </Link>
          </Reveal>

          <div className="car-grid">
            {(loading ? Array.from({ length: 4 }) : vehicles).map((vehicle, index) =>
              loading ? (
                <div key={index} className="skeleton skeleton-card" />
              ) : (
                <Reveal key={vehicle.slug} delay={index * 70}>
                  <VehicleCard vehicle={vehicle} onBook={setBookingVehicle} highlight={index === 0} />
                </Reveal>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="benefits" id="services">
        <div className="container">
          <div className="benefit-grid">
            {benefits.map(({ Icon, text }, index) => (
              <Reveal key={text} className="benefit" delay={index * 60}>
                <span className="benefit-icon">
                  <Icon width={22} height={22} />
                </span>
                <p className="benefit-text">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        className="tesla"
        onClick={() => navigate('/fleet?brand=Tesla')}
        role="link"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter') navigate('/fleet?brand=Tesla')
        }}
        aria-label="Browse Tesla cars"
      >
        <img className="tesla-img" src="/images/tesla.jpg" alt="Black Tesla with open doors in a dark studio" />
        <div className="tesla-shade" />
        <div className="tesla-inner">
          <div>
            <h2 className="tesla-title">
              Book Tesla with
              <br />a big discount
            </h2>
            <div className="tesla-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={(event) => {
                  event.stopPropagation()
                  navigate('/vehicles/tesla-model-x')
                }}
              >
                Book Now <IconArrowRight width={16} height={16} />
              </button>
            </div>
          </div>
          <div className="promo">
            <span className="promo-num">50%</span>
            <span className="promo-label">
              For everyone
              <br />
              Tesla cars
            </span>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Good to know</p>
              <h2 className="section-title">Frequently asked</h2>
            </div>
            <Link to="/faq" className="section-link">
              All questions <IconArrowRight width={15} height={15} />
            </Link>
          </Reveal>
          <Reveal>
            <FaqAccordion items={homeFaqs} defaultOpen={0} />
          </Reveal>
        </div>
      </section>

      {bookingVehicle && <BookingModal vehicle={bookingVehicle} onClose={() => setBookingVehicle(null)} />}
    </main>
  )
}
