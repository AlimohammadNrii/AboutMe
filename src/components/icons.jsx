const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function IconSearch(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  )
}

export function IconUser(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
    </svg>
  )
}

export function IconArrowRight(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

export function IconArrowUpRight(props) {
  return (
    <svg {...base} {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  )
}

export function IconMenu(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 8h16" />
      <path d="M4 16h16" />
    </svg>
  )
}

export function IconClose(props) {
  return (
    <svg {...base} {...props}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </svg>
  )
}

export function IconChevronDown(props) {
  return (
    <svg {...base} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function IconPhone(props) {
  return (
    <svg {...base} {...props}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="3" />
      <path d="M11 18.5h2" />
    </svg>
  )
}

export function IconDiamond(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3 3.5 9.2 12 21l8.5-11.8Z" />
      <path d="M3.5 9.2h17" />
      <path d="m8.6 9.2 3.4 11.8 3.4-11.8L12 3Z" />
    </svg>
  )
}

export function IconClock(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  )
}

export function IconNoFee(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M7.5 15.5 15.5 8.5" />
      <path d="M9.2 9.4h1.6M13.2 14.6h1.6" />
    </svg>
  )
}

export function IconCheck(props) {
  return (
    <svg {...base} {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

export function IconSeat(props) {
  return (
    <svg {...base} {...props}>
      <path d="M7 4.5h6.5a2 2 0 0 1 2 2v7H7Z" />
      <path d="M5.5 13.5h12v3a2.5 2.5 0 0 1-2.5 2.5H8a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M5.5 16.5H4" />
    </svg>
  )
}

export function IconGauge(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4.5 17a8 8 0 1 1 15 0" />
      <path d="m12 13 3.5-3.5" />
      <circle cx="12" cy="13.5" r="1.2" />
    </svg>
  )
}

export function IconFuel(props) {
  return (
    <svg {...base} {...props}>
      <path d="M5.5 20.5V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14.5" />
      <path d="M4 20.5h11" />
      <path d="M13.5 10h2.2a2.3 2.3 0 0 1 2.3 2.3v3.9a1.8 1.8 0 0 0 3.6 0V9.4L18.8 6.6" />
      <path d="M7.5 8.5h4" />
    </svg>
  )
}

export function IconGear(props) {
  return (
    <svg {...base} {...props}>
      <path d="M7 5v14M12 5v14M17 5v9" />
      <path d="M5 5h4M10 5h4M15 5h4M5 19h4M10 19h4" />
      <path d="M15 14h4" />
    </svg>
  )
}

export function IconMail(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 8 8 5 8-5" />
    </svg>
  )
}

export function IconPin(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.4" />
    </svg>
  )
}

export function IconCalendar(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8.5 3.5v3M15.5 3.5v3" />
    </svg>
  )
}

export function IconYoutube(props) {
  return (
    <svg {...base} {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10.5 9.5 5 2.5-5 2.5Z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function IconFacebook(props) {
  return (
    <svg {...base} {...props}>
      <path d="M14.5 8.5h2.2V5.4h-2.4c-2.2 0-3.6 1.4-3.6 3.6v2.1H8.5v3.1h2.2v6.3h3.2v-6.3h2.4l.5-3.1h-2.9V9.4c0-.6.2-.9.6-.9Z" />
    </svg>
  )
}

export function IconX(props) {
  return (
    <svg {...base} {...props}>
      <path d="m4.5 4.5 15 15" />
      <path d="M19.5 4.5 4.5 19.5" />
    </svg>
  )
}

export function IconInstagram(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function IconLinkedin(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M8 10.5V17M8 7.6v.1" />
      <path d="M12 17v-3.6a2.4 2.4 0 0 1 4.8 0V17" />
      <path d="M12 10.5V17" />
    </svg>
  )
}
