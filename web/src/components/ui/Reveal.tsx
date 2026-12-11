import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  duration?: number
}

const EASE = [0.16, 1, 0.3, 1] as const

export default function Reveal({ children, className, delay = 0, y = 38, duration = 0.9 }: RevealProps) {
  const reduce = useReducedMotion()

  if (reduce) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px -8% 0px' }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

type ImageRevealProps = {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  priority?: boolean
  scale?: number
}

export function ImageReveal({ src, alt, className, imgClassName, priority = false, scale = 1.12 }: ImageRevealProps) {
  const reduce = useReducedMotion()

  return (
    <div className={`overflow-hidden ${className ?? ''}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        initial={reduce ? undefined : { scale, opacity: 0 }}
        whileInView={reduce ? undefined : { scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 1.5, ease: EASE }}
        className={`h-full w-full object-cover ${imgClassName ?? ''}`}
      />
    </div>
  )
}
