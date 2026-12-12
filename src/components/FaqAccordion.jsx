import { useState } from 'react'
import { IconChevronDown } from './icons.jsx'

export default function FaqAccordion({ items, defaultOpen = -1 }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const isOpen = open === index
        return (
          <div key={item.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              className="faq-q"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : index)}
            >
              {item.q}
              <IconChevronDown width={18} height={18} />
            </button>
            <div className="faq-a">
              <div>
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
