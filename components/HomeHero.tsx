import Image from 'next/image';
import Link from 'next/link';
import Icon from './Icon';
import StatsStrip from './StatsStrip';
import type { SiteContent } from '@/lib/types';
import { safeExternalHref } from '@/lib/utils';

export default function HomeHero({ content }: { content: SiteContent }) {
  const { hero, stats, brand } = content;

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <h1 id="hero-title" className="hero__title">
          {hero.headline}
        </h1>

        <div className="hero__stage">
          <div className="hero__aside hero__aside--start">
            <p className="hero__subtitle">{hero.subtitle}</p>
            <p className="hero__description">{hero.description}</p>
            <div className="hero__actions">
              <Link className="btn btn--dark" href={safeExternalHref(hero.primaryCta.href)}>
                {hero.primaryCta.label}
                <Icon name="arrowLeft" size={18} />
              </Link>
              <Link className="btn btn--outline" href={safeExternalHref(hero.secondaryCta.href)}>
                {hero.secondaryCta.label}
              </Link>
            </div>
          </div>

          <div className="hero__visual">
            <Image
              src={hero.image || '/images/hero.png'}
              alt={`رندر معماری پروژه مسکونی ${brand.name}`}
              width={1248}
              height={832}
              priority
              sizes="(max-width: 1100px) 88vw, 60vw"
            />
          </div>

          <div className="hero__aside hero__aside--end">
            <div className="hero-card">
              <h2 className="hero-card__title">{hero.cardTitle}</h2>
              <p className="hero-card__text">{hero.cardText}</p>
              <Link className="btn btn--dark btn--block" href={safeExternalHref(hero.cardCta.href)}>
                {hero.cardCta.label}
                <Icon name="arrowLeft" size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <StatsStrip items={stats.items} note={stats.note} />
    </section>
  );
}
