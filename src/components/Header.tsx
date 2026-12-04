import { locales, type Locale } from '../i18n/messages.ts'
import { useLocale } from '../i18n/useLocale.ts'
import { HeaderSearch } from './HeaderSearch.tsx'

const languageName: Record<Locale, 'portuguese' | 'english'> = {
  pt: 'portuguese',
  en: 'english',
}

export function Header() {
  const { locale, setLocale, messages } = useLocale()

  return (
    <header className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(22rem,40rem)_minmax(0,1fr)] lg:px-10">
      <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3 justify-self-start">
        <AtomMark />
        <p className="truncate font-serif text-lg text-ink sm:text-xl">{messages.courseTitle}</p>
      </div>
      <div className="col-span-2 col-start-1 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
        <HeaderSearch />
      </div>
      <div className="col-start-2 row-start-1 justify-self-end md:col-start-3">
        <div
          role="group"
          aria-label={messages.languageLabel}
          className="inline-flex rounded-full border border-line bg-paper p-0.5 shadow-sm"
        >
          {locales.map((code) => {
            const selected = locale === code
            return (
              <button
                key={code}
                type="button"
                aria-pressed={selected}
                aria-label={messages[languageName[code]]}
                onClick={() => setLocale(code)}
                className={[
                  'cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss',
                  selected ? 'bg-moss-soft text-moss' : 'text-muted hover:text-ink',
                ].join(' ')}
              >
                {code.toUpperCase()}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}

function AtomMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="size-9 shrink-0 rounded-xl bg-paper">
      <ellipse cx="16" cy="16" rx="11" ry="4.5" fill="none" stroke="#241f1a" strokeWidth="1.4" />
      <ellipse
        cx="16"
        cy="16"
        rx="11"
        ry="4.5"
        fill="none"
        stroke="#241f1a"
        strokeWidth="1.4"
        transform="rotate(60 16 16)"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="11"
        ry="4.5"
        fill="none"
        stroke="#241f1a"
        strokeWidth="1.4"
        transform="rotate(120 16 16)"
      />
      <circle cx="16" cy="16" r="2.2" fill="#246246" />
    </svg>
  )
}
