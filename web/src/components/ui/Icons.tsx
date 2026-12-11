type IconProps = { className?: string }

export const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className={className} aria-hidden="true">
    <path d="M20 12H4" strokeLinecap="round" />
    <path d="M10 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ArrowUpRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className={className} aria-hidden="true">
    <path d="M7 17L17 7" strokeLinecap="round" />
    <path d="M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Instagram = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className={className} aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17" cy="7" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

export const Linkedin = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4v11H3v-11Zm6.5 0h3.8v1.5h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.75v5.7h-4v-5.05c0-1.2-.02-2.75-1.75-2.75-1.75 0-2.02 1.3-2.02 2.66v5.14h-4v-11Z" />
  </svg>
)

export const Telegram = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.6 4.3 18.4 20c-.24 1.06-.86 1.32-1.74.82l-4.8-3.54-2.32 2.23c-.26.26-.47.47-.96.47l.34-4.9 8.92-8.06c.39-.35-.08-.54-.6-.2L6.2 13.2 1.4 11.7c-1.04-.33-1.06-1.04.22-1.54l18.8-7.25c.87-.32 1.63.2 1.18 1.39Z" />
  </svg>
)

export const Whatsapp = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.94.54 3.75 1.5 5.3L2 22l4.98-1.64a9.8 9.8 0 0 0 5.06 1.4h.01c5.43 0 9.84-4.4 9.84-9.84C21.89 6.4 17.48 2 12.04 2Zm5.75 14.05c-.24.68-1.42 1.3-1.96 1.36-.54.05-1.05.24-3.54-.74-3-1.2-4.87-4.3-5.02-4.5-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.2.32-.39.5-.19.18-.29.3-.42.5-.13.2-.28.42-.12.7.16.27.7 1.16 1.5 1.88 1.03.92 1.9 1.2 2.17 1.34.27.14.43.12.59-.07.16-.2.68-.79.86-1.06.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.88.27.13.45.2.52.31.07.11.07.65-.17 1.33Z" />
  </svg>
)

export const Menu = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className={className} aria-hidden="true">
    <path d="M4 8h16M4 16h16" strokeLinecap="round" />
  </svg>
)

export const Close = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className={className} aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
)

export const SocialIcons = ({ className }: IconProps) => (
  <div className={`flex items-center gap-2.5 ${className ?? ''}`}>
    <a
      href="https://instagram.com"
      target="_blank"
      rel="noreferrer noopener"
      aria-label="اینستاگرام کدینو"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/15 text-ivory/70 transition-colors duration-500 hover:border-ivory/40 hover:text-ivory"
    >
      <Instagram className="h-4 w-4" />
    </a>
    <a
      href="https://linkedin.com"
      target="_blank"
      rel="noreferrer noopener"
      aria-label="لینکدین کدینو"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/15 text-ivory/70 transition-colors duration-500 hover:border-ivory/40 hover:text-ivory"
    >
      <Linkedin className="h-3.5 w-3.5" />
    </a>
    <a
      href="https://t.me"
      target="_blank"
      rel="noreferrer noopener"
      aria-label="تلگرام کدینو"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/15 text-ivory/70 transition-colors duration-500 hover:border-ivory/40 hover:text-ivory"
    >
      <Telegram className="h-4 w-4" />
    </a>
  </div>
)
