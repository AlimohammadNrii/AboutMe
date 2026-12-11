import Reveal from './Reveal'

export default function PageHeader({
  label,
  title,
  description,
  children,
}: {
  label: string
  title: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <header className="relative border-b border-ivory/10 pt-[130px] pb-14 md:pt-[190px] md:pb-20">
      <div className="shell">
        <Reveal>
          <p className="label mb-5">{label}</p>
          <h1 className="display max-w-[20ch] text-[clamp(40px,7vw,92px)]">{title}</h1>
          {description && (
            <p className="mt-7 max-w-[52ch] text-[14px] leading-8 text-khaki">{description}</p>
          )}
          {children}
        </Reveal>
      </div>
    </header>
  )
}
