import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function Logo({
  name,
  latinName,
  light = false,
  href = '/',
}: {
  name: string;
  latinName?: string;
  light?: boolean;
  href?: string;
}) {
  return (
    <Link href={href} className={cn('logo', light && 'logo--light')} aria-label={name}>
      <svg className="logo__mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M6 34h28M10 34V22h20v12M14 22V12h12v10M18 12V5h5v7"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
      <span className="logo__text">
        <span className="logo__name">{name}</span>
        {latinName ? <span className="logo__latin">{latinName}</span> : null}
      </span>
    </Link>
  );
}
