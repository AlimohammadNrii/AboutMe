'use client';

import { createElement, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type RevealTag = 'div' | 'section' | 'article' | 'figure' | 'li' | 'p' | 'span' | 'header';

export default function Reveal({
  children,
  as = 'div',
  className,
  delay = 0,
  variant,
}: {
  children: ReactNode;
  as?: RevealTag;
  className?: string;
  delay?: number;
  variant?: 'left' | 'right' | 'zoom';
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style = delay ? ({ ['--reveal-delay' as string]: `${delay}ms` } as CSSProperties) : undefined;

  return createElement(
    as,
    {
      ref,
      className: cn('reveal', variant && `reveal--${variant}`, visible && 'is-visible', className),
      style,
    },
    children
  );
}
