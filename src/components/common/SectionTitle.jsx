export default function SectionTitle({ eyebrow, title, description, align = 'left' }) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      {eyebrow && (
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      )}
      <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{title}</h2>
      {description && (
        <p className="mt-4 max-w-3xl text-base-content/70">{description}</p>
      )}
    </div>
  )
}
