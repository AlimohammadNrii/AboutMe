import { useEffect, useRef, useState } from 'react'

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setEnabled(true)
  }, [])

  useEffect(() => {
    if (!enabled) return

    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let ringX = x
    let ringY = y
    let frame = 0

    const onMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }
      const target = (event.target as HTMLElement | null)?.closest('[data-cursor]')
      setLabel(target ? target.getAttribute('data-cursor') : null)
    }

    const render = () => {
      ringX += (x - ringX) * 0.14
      ringY += (y - ringY) * 0.14
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      }
      frame = window.requestAnimationFrame(render)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    frame = window.requestAnimationFrame(render)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.cancelAnimationFrame(frame)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[75] hidden lg:block" aria-hidden="true">
      <div
        ref={ringRef}
        className={`absolute -left-16 -top-16 flex h-32 w-32 items-center justify-center rounded-full border border-ivory/30 transition-[opacity,background-color,border-color] duration-500 ${
          label ? 'bg-ivory/95 opacity-100' : 'opacity-0'
        }`}
      >
        <span className="px-4 text-center text-[10px] font-medium tracking-[0.18em] text-obsidian">{label ?? ''}</span>
      </div>
      <div
        ref={dotRef}
        className={`absolute -left-1 -top-1 h-2 w-2 rounded-full bg-ivory transition-opacity duration-300 ${
          label ? 'opacity-0' : 'opacity-70'
        }`}
      />
    </div>
  )
}
