import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { Logo, ProjectVisual } from '../../components/site/visuals';
import { LanguageSwitch } from '../../components/site/SiteChrome';

export function AuthShell({ children }: { children: ReactNode }) {
  const { fa } = useI18n();
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-charcoal p-10 text-ivory lg:flex">
        <Link to="/" aria-label="NOURI">
          <Logo light />
        </Link>
        <ProjectVisual variant="living" className="absolute inset-0 h-full w-full opacity-35" ratio="square" />
        <div className="relative max-w-sm">
          <p className="eyebrow !text-ivory/50">{fa ? 'استودیو طراحی خانه من' : 'My Home Design Studio'}</p>
          <p className="mt-4 font-display text-3xl leading-snug">
            {fa
              ? '«هر اتاق یک پلان دارد، هر پلان یک عدد، و هر عدد یک تصمیم.»'
              : '“Every room has a plan, every plan a number, and every number a decision.”'}
          </p>
          <p className="mt-4 text-[12px] text-ivory/50">
            {fa ? 'کیان نوری — بنیان‌گذار' : 'Kian Nouri — Founder'}
          </p>
        </div>
        <div className="relative flex gap-6 text-[10px] uppercase tracking-[0.18em] text-ivory/40">
          <span>Berlin</span>
          <span>Tehran</span>
          <span>Est. 2011</span>
        </div>
      </div>

      <div className="flex flex-col bg-ivory">
        <div className="flex items-center justify-between border-b border-line px-6 py-5 lg:justify-end lg:border-0">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <div className="flex items-center gap-4">
            <LanguageSwitch />
            <Link to="/" className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-stone hover:text-charcoal">
              <ArrowLeft size={13} className="rtl:rotate-180" />
              {fa ? 'بازگشت' : 'Back'}
            </Link>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
