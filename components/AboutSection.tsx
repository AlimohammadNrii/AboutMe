import Image from 'next/image';
import Link from 'next/link';
import Icon from './Icon';
import Parallax from './Parallax';
import Reveal from './Reveal';
import type { SiteContent } from '@/lib/types';
import { safeExternalHref } from '@/lib/utils';

export default function AboutSection({ content }: { content: SiteContent }) {
  const { about } = content;

  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container about-grid">
        <Reveal className="about-media" variant="left">
          <div className="about-media__frame">
            <Parallax>
              <Image
                src={about.image || '/images/about.png'}
                alt={about.imageCaption || 'معماری مجموعه'}
                fill
                sizes="(max-width: 1100px) 100vw, 45vw"
              />
            </Parallax>
          </div>
          {about.imageCaption ? <p className="about-media__caption">{about.imageCaption}</p> : null}
        </Reveal>

        <div className="about-copy">
          <Reveal>
            {about.eyebrow ? <p className="eyebrow">{about.eyebrow}</p> : null}
            <h2 className="section-title" id="about-title">
              {about.title}
            </h2>
          </Reveal>

          <div className="about-copy__paragraphs">
            {about.paragraphs.map((paragraph, index) => (
              <Reveal as="p" key={index} delay={index * 90}>
                {paragraph}
              </Reveal>
            ))}
          </div>

          <Reveal className="about-copy__actions" delay={180}>
            <Link className="btn btn--dark" href={safeExternalHref(about.buttonHref)}>
              {about.buttonLabel}
              <Icon name="arrowLeft" size={18} />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
