import Link from 'next/link';
import Icon from './Icon';
import Reveal from './Reveal';

export default function CtaBand({
  title,
  text,
  ctaLabel,
  ctaHref = '/contact',
}: {
  title: string;
  text?: string;
  ctaLabel: string;
  ctaHref?: string;
}) {
  return (
    <section className="cta-band">
      <div className="container cta-band__inner">
        <Reveal>
          <h2 className="cta-band__title">{title}</h2>
          {text ? <p className="cta-band__text">{text}</p> : null}
        </Reveal>
        <Reveal delay={120}>
          <Link href={ctaHref} className="btn btn--light">
            {ctaLabel}
            <Icon name="arrowLeft" size={18} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
