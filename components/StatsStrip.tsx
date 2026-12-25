import Reveal from './Reveal';
import type { StatItem } from '@/lib/types';

export default function StatsStrip({ items, note }: { items: StatItem[]; note?: string }) {
  if (!items.length) return null;
  return (
    <div className="stats">
      <div className="container">
        <div className="stats__grid">
          {items.map((stat, index) => (
            <Reveal key={`${stat.label}-${index}`} className="stat" delay={index * 90}>
              <span className="stat__value">{stat.value}</span>
              <span className="stat__label">{stat.label}</span>
            </Reveal>
          ))}
        </div>
        {note ? <p className="stats__note">{note}</p> : null}
      </div>
    </div>
  );
}
