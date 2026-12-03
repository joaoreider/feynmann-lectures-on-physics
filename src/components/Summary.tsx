import type { Section } from '../content/types.ts'
import { useLocale } from '../i18n/useLocale.ts'

type SummaryProps = {
  section: Section
}

export function Summary({ section }: SummaryProps) {
  const { locale, messages } = useLocale()

  return (
    <aside className="rounded-2xl border border-line bg-paper px-5 py-6 lg:overflow-auto lg:px-6">
      <p className="text-xs font-semibold tracking-[0.16em] text-moss uppercase">{messages.summary}</p>
      <h2 className="mt-3 font-serif text-2xl text-ink">{section.title[locale]}</h2>
      <p className="mt-1 text-sm text-muted">
        {messages.section} {section.number}
      </p>
      <div className="mt-5 space-y-4">
        {section.summary[locale].map((paragraph) => (
          <p key={paragraph} className="text-justify font-serif text-lg leading-relaxed text-ink">
            {paragraph}
          </p>
        ))}
      </div>
    </aside>
  )
}
