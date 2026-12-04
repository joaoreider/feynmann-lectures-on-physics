import type { Section } from '../content/types.ts'
import { useLocale } from '../i18n/useLocale.ts'

const gridStyle = {
  backgroundImage: 'radial-gradient(rgb(36 31 26 / 0.16) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
}

type StageProps = {
  section: Section
}

export function Stage({ section }: StageProps) {
  const { locale, messages } = useLocale()

  if (section.visualization) {
    const Visualization = section.visualization
    return (
      <div className="relative min-h-80 flex-1 overflow-hidden rounded-2xl border border-line bg-paper-sunk">
        <Visualization />
      </div>
    )
  }

  return (
    <div className="relative flex min-h-80 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line bg-paper-sunk">
      <div aria-hidden="true" className="absolute inset-0" style={gridStyle} />
      <div className="relative max-w-md px-6 text-center">
        <p className="font-serif text-2xl text-balance text-ink sm:text-3xl">
          {messages.stagePlaceholder}
        </p>
        <p className="mt-3 text-sm text-muted">
          {messages.section} {section.number} · {section.title[locale]}
        </p>
      </div>
    </div>
  )
}
