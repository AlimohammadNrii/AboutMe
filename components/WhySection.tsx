import Reveal from './Reveal';
import { faNumber } from '@/lib/utils';
import type { WhyItem } from '@/lib/types';

export default function WhySection({ items }: { items: WhyItem[] }) {
  if (!items.length) return null;

  return (
    <div className="why-grid">
      {items.map((item, index) => (
        <Reveal as="article" key={`${item.title}-${index}`} className="why-item" delay={(index % 3) * 90}>
          <span className="why-item__num">{faNumber(index + 1, 2)}</span>
          <h3 className="why-item__title">{item.title}</h3>
          <p className="why-item__desc">{item.description}</p>
        </Reveal>
      ))}
    </div>
  );
}
