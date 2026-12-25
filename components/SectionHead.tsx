import type { ReactNode } from 'react';
import Reveal from './Reveal';

export default function SectionHead({
  eyebrow,
  title,
  text,
  aside,
  id,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <div className="section-head">
      <Reveal className="section-head__main">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="section-title" id={id}>
          {title}
        </h2>
      </Reveal>
      {text || aside ? (
        <Reveal className="section-head__aside" delay={140}>
          {text ? <p className="section-text">{text}</p> : null}
          {aside}
        </Reveal>
      ) : null}
    </div>
  );
}
