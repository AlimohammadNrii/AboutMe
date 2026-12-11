import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { MANIFESTO } from '../../lib/content'
import Reveal from '../ui/Reveal'

function Word({
  children,
  progress,
  range,
}: {
  children: string
  progress: ReturnType<typeof useScroll>['scrollYProgress']
  range: [number, number]
}) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}&nbsp;
    </motion.span>
  )
}

export default function Manifesto() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  const words = MANIFESTO.split(' ')

  return (
    <section className="relative border-t border-ivory/10 py-24 md:py-36" aria-labelledby="manifesto-heading">
      <div className="shell">
        <Reveal className="mb-12 flex items-center gap-4">
          <span className="h-px w-10 bg-ivory/30" />
          <p className="label">Manifesto</p>
        </Reveal>

        <h2 id="manifesto-heading" className="sr-only">
          بیانیهٔ کدینو
        </h2>

        <div ref={ref} className="max-w-[26ch] md:max-w-[22ch]">
          <p
            className="display text-[clamp(26px,4.1vw,56px)] leading-[1.35] text-ivory"
            aria-label={MANIFESTO}
          >
            {words.map((word, index) => (
              <Word
                key={`${word}-${index}`}
                progress={scrollYProgress}
                range={[index / words.length, (index + 1.6) / words.length]}
              >
                {word}
              </Word>
            ))}
          </p>
          {reduce && <span className="sr-only">{MANIFESTO}</span>}
        </div>
      </div>
    </section>
  )
}
