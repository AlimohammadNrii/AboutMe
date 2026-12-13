import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, useInView } from 'framer-motion';
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

export const cx = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'quiet' | 'brass' | 'danger';
  size?: 'md' | 'sm';
};

export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return (
    <button
      className={cx(
        'btn',
        variant === 'primary' && 'btn-primary',
        variant === 'ghost' && 'btn-ghost',
        variant === 'quiet' && 'btn-quiet',
        variant === 'brass' && 'btn-brass',
        variant === 'danger' && 'btn-danger',
        size === 'sm' && 'btn-sm',
        className,
      )}
      {...props}
    />
  );
}

export function ButtonLink({
  to,
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...rest
}: {
  to: string;
  children: ReactNode;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  className?: string;
} & Omit<React.ComponentProps<typeof Link>, 'to' | 'className' | 'children'>) {
  return (
    <Link
      to={to}
      className={cx(
        'btn',
        variant === 'primary' && 'btn-primary',
        variant === 'ghost' && 'btn-ghost',
        variant === 'quiet' && 'btn-quiet',
        variant === 'brass' && 'btn-brass',
        variant === 'danger' && 'btn-danger',
        size === 'sm' && 'btn-sm',
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
  required,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <label className={cx('block', className)}>
      <span className="label">
        {label}
        {required && <span className="ms-1 text-brass">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] text-stone">{hint}</span>}
    </label>
  );
}

export const Input = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
  <input className={cx('input', className)} {...props} />
);

export const Textarea = ({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea className={cx('input min-h-[110px] resize-y', className)} {...props} />
);

export const Select = ({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select className={cx('input appearance-none', className)} {...props}>
    {children}
  </select>
);

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brass' | 'green' | 'red' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em]',
        tone === 'neutral' && 'border-line bg-cream text-charcoal/70',
        tone === 'brass' && 'border-brass/30 bg-brass/10 text-brass',
        tone === 'green' && 'border-emerald-900/20 bg-emerald-900/5 text-emerald-900',
        tone === 'red' && 'border-red-900/20 bg-red-900/5 text-red-900',
      )}
    >
      {children}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          'relative max-h-[92vh] w-full overflow-y-auto border border-line bg-cream p-6 shadow-soft thin-scrollbar sm:p-8',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-lg',
        )}
      >
        <div className="mb-6 flex items-start justify-between gap-6">
          <h2 className="display text-2xl">{title}</h2>
          <button onClick={onClose} className="text-stone transition-colors hover:text-charcoal" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { key: string; label: string; count?: number }[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div className={cx('no-scrollbar flex gap-6 overflow-x-auto border-b border-line', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={cx(
            'relative whitespace-nowrap pb-3 text-[12px] uppercase tracking-[0.14em] transition-colors',
            value === tab.key ? 'text-charcoal' : 'text-stone hover:text-charcoal/80',
          )}
        >
          {tab.label}
          {tab.count !== undefined && <span className="ms-1.5 text-[10px] text-stone">{tab.count}</span>}
          {value === tab.key && <span className="absolute inset-x-0 -bottom-px h-px bg-charcoal" />}
        </button>
      ))}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-stone">
      <span className="h-3 w-3 animate-spin rounded-full border border-stone/40 border-t-charcoal" />
      {label}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-line px-6 py-16 text-center">
      <p className="display text-xl text-charcoal/80">{title}</p>
      {body && <p className="max-w-md text-sm text-stone">{body}</p>}
      {action}
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  action,
  align = 'start',
  className,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  action?: ReactNode;
  align?: 'start' | 'center';
  className?: string;
}) {
  return (
    <div
      className={cx(
        'flex flex-col gap-5 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cx('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="display h2">{title}</h2>
        {body && <p className="lede mt-4 max-w-xl">{body}</p>}
      </div>
      {action}
    </div>
  );
}

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => (
        <div key={item.q}>
          <button
            onClick={() => setOpen(open === index ? null : index)}
            className="flex w-full items-center justify-between gap-6 py-5 text-start"
            aria-expanded={open === index}
          >
            <span className="text-[15px] font-medium text-charcoal">{item.q}</span>
            <span className={cx('text-stone transition-transform duration-300', open === index && 'rotate-45')}>+</span>
          </button>
          <motion.div
            initial={false}
            animate={{ height: open === index ? 'auto' : 0, opacity: open === index ? 1 : 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-6 pe-10 text-sm leading-relaxed text-charcoal/70">{item.a}</p>
          </motion.div>
        </div>
      ))}
    </div>
  );
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  const tone =
    ['COMPLETED', 'ACCEPTED', 'CONFIRMED', 'FULFILLED', 'PUBLISHED'].includes(status)
      ? 'green'
      : ['DECLINED'].includes(status)
        ? 'red'
        : ['NEW', 'IN_REVIEW', 'QUOTE_REQUESTED'].includes(status)
          ? 'brass'
          : 'neutral';
  return <Badge tone={tone as 'neutral' | 'brass' | 'green' | 'red'}>{label}</Badge>;
}
