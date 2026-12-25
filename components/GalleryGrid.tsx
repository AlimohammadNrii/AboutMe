import Image from 'next/image';
import Reveal from './Reveal';
import type { GalleryItem } from '@/lib/types';

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  if (!items.length) return null;

  return (
    <div className="gallery-masonry">
      {items.map((item, index) => (
        <Reveal
          as="figure"
          key={`${item.image}-${index}`}
          className={`gallery-item gallery-item--${item.size || 'normal'}`}
          delay={(index % 3) * 100}
        >
          <div className="gallery-item__frame">
            <Image
              src={item.image}
              alt={item.caption || item.category || 'گالری معماری'}
              fill
              sizes="(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 33vw"
            />
          </div>
          {item.caption || item.category ? (
            <figcaption className="gallery-item__caption">
              {item.category ? <span className="gallery-item__category">{item.category}</span> : null}
              {item.caption ? <span className="gallery-item__title">{item.caption}</span> : null}
            </figcaption>
          ) : null}
        </Reveal>
      ))}
    </div>
  );
}
