import { Link } from 'react-router-dom'
import FaqAccordion from '../components/FaqAccordion.jsx'
import Reveal from '../components/Reveal.jsx'
import { faqGroups } from '../data/faq.js'

export default function Faq() {
  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1 className="page-title">Frequently asked questions</h1>
            <p className="page-sub">
              Everything about booking, paying, cancelling and collecting your car. Still unsure?{' '}
              <Link to="/contact" style={{ color: 'var(--blue-strong)' }}>
                Talk to our team
              </Link>
              .
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 44, maxWidth: 880 }}>
          {faqGroups.map((group, index) => (
            <Reveal key={group.id}>
              <h2 className="section-title" style={{ fontSize: 'clamp(22px, 2.4vw, 30px)', marginBottom: 16 }}>
                {group.title}
              </h2>
              <FaqAccordion items={group.items} defaultOpen={index === 0 ? 0 : -1} />
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  )
}
