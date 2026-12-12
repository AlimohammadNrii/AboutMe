import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BookingModal from '../components/BookingModal.jsx'
import BookingSearch from '../components/BookingSearch.jsx'
import VehicleCard from '../components/VehicleCard.jsx'
import { IconCalendar, IconClose, IconPin } from '../components/icons.jsx'
import { api } from '../lib/api.js'
import { formatDate } from '../lib/format.js'

export default function Fleet() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryKey = searchParams.toString()

  const [vehicles, setVehicles] = useState([])
  const [facets, setFacets] = useState({ brands: [], categories: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingVehicle, setBookingVehicle] = useState(null)
  const [editSearch, setEditSearch] = useState(false)
  const [term, setTerm] = useState(searchParams.get('q') || '')

  const brands = useMemo(
    () => (searchParams.get('brand') || '').split(',').filter(Boolean),
    [queryKey],
  )
  const categories = useMemo(
    () => (searchParams.get('category') || '').split(',').filter(Boolean),
    [queryKey],
  )

  const pickup = searchParams.get('pickup') || ''
  const dropoff = searchParams.get('dropoff') || ''
  const date = searchParams.get('date') || ''
  const time = searchParams.get('time') || ''
  const start = searchParams.get('start') || ''
  const end = searchParams.get('end') || ''
  const hasSearch = Boolean(date && (pickup || dropoff))

  const update = (patch) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)
      if (empty) next.delete(key)
      else next.set(key, Array.isArray(value) ? value.join(',') : String(value))
    })
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    api
      .facets()
      .then((data) => setFacets(data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .vehicles({
        q: searchParams.get('q') || '',
        brand: brands,
        category: categories,
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        sort: searchParams.get('sort') || '',
        start,
        end,
      })
      .then((data) => {
        if (!active) return
        setVehicles(data.vehicles)
        setError('')
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [queryKey])

  useEffect(() => {
    setTerm(searchParams.get('q') || '')
  }, [queryKey])

  useEffect(() => {
    if (term === (searchParams.get('q') || '')) return undefined
    const timer = window.setTimeout(() => update({ q: term.trim() }), 350)
    return () => window.clearTimeout(timer)
  }, [term])

  const toggleValue = (key, value, current) => {
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    update({ [key]: next })
  }

  const resetFilters = () => setSearchParams({}, { replace: true })

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1 className="page-title">Our fleet</h1>
            <p className="page-sub">
              Every car is serviced, detailed and delivered with a full tank. Filter by brand, body type or
              budget to find yours.
            </p>
          </div>
        </div>

        {hasSearch && (
          <div className="search-summary">
            <span className="chip">
              <IconPin width={14} height={14} /> {pickup || 'Pick up'}
            </span>
            <span className="chip">
              <IconPin width={14} height={14} /> {dropoff || 'Drop off'}
            </span>
            <span className="chip">
              <IconCalendar width={14} height={14} /> {formatDate(date)} {time}
            </span>
            <span className="summary-spacer" />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditSearch((open) => !open)}>
              {editSearch ? 'Close' : 'Modify search'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSearchParams({})}>
              <IconClose width={14} height={14} /> Clear
            </button>
          </div>
        )}

        {editSearch && (
          <div style={{ marginBottom: 24 }}>
            <BookingSearch
              initial={{ pickup, dropoff, date, time, tab: searchParams.get('tab') || 'distance' }}
              onSearch={(params) => {
                update(params)
                setEditSearch(false)
              }}
            />
          </div>
        )}

        <div className="fleet-layout">
          <aside className="filters" aria-label="Filters">
            <div className="filter-group">
              <span className="filter-title">Brand</span>
              {facets.brands.length === 0 && <span className="results-count">Loading…</span>}
              {facets.brands.map((brand) => (
                <label key={brand.name} className="check">
                  <input
                    type="checkbox"
                    checked={brands.includes(brand.name)}
                    onChange={() => toggleValue('brand', brand.name, brands)}
                  />
                  {brand.name}
                  <span style={{ marginLeft: 'auto', color: 'var(--muted-soft)', fontSize: 12 }}>{brand.count}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <span className="filter-title">Body type</span>
              {facets.categories.map((category) => (
                <label key={category.name} className="check">
                  <input
                    type="checkbox"
                    checked={categories.includes(category.name)}
                    onChange={() => toggleValue('category', category.name, categories)}
                  />
                  {category.name}
                  <span style={{ marginLeft: 'auto', color: 'var(--muted-soft)', fontSize: 12 }}>
                    {category.count}
                  </span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <span className="filter-title">Price per day</span>
              <div className="price-row">
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Min"
                  aria-label="Minimum price"
                  value={searchParams.get('minPrice') || ''}
                  onChange={(event) => update({ minPrice: event.target.value })}
                />
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Max"
                  aria-label="Maximum price"
                  value={searchParams.get('maxPrice') || ''}
                  onChange={(event) => update({ maxPrice: event.target.value })}
                />
              </div>
            </div>

            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              Reset filters
            </button>
          </aside>

          <div>
            <div className="fleet-toolbar">
              <input
                className="input"
                type="search"
                name="q"
                placeholder="Search by vehicle name"
                aria-label="Search the fleet by vehicle name"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="results-count">
                  {loading ? 'Searching…' : `${vehicles.length} ${vehicles.length === 1 ? 'car' : 'cars'}`}
                </span>
                <select
                  className="select"
                  style={{ width: 190 }}
                  aria-label="Sort vehicles"
                  value={searchParams.get('sort') || 'position'}
                  onChange={(event) => update({ sort: event.target.value === 'position' ? '' : event.target.value })}
                >
                  <option value="position">Recommended</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="name">Name: A–Z</option>
                </select>
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {loading ? (
              <div className="fleet-grid">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="skeleton skeleton-card" />
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div className="empty">
                <h3>No cars match those filters</h3>
                <p>
                  {hasSearch
                    ? 'Every car in this group is already reserved for your dates. Try another day or widen your filters.'
                    : 'Try a different brand, body type or price range.'}
                </p>
                <button type="button" className="btn btn-dark btn-sm" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="fleet-grid">
                {vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} onBook={setBookingVehicle} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {bookingVehicle && <BookingModal vehicle={bookingVehicle} onClose={() => setBookingVehicle(null)} />}
    </main>
  )
}
