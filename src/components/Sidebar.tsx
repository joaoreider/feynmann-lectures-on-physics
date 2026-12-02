import { NavLink } from 'react-router'
import { chapters, sectionPath } from '../content/index.ts'
import { useLocale } from '../i18n/useLocale.ts'

export function Sidebar() {
  const { locale, messages } = useLocale()

  return (
    <nav
      aria-label={messages.chapters}
      className="rounded-2xl border border-line bg-paper px-3 py-4 lg:overflow-auto"
    >
      <p className="px-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">
        {messages.chapters}
      </p>
      <ul className="mt-3 space-y-4">
        {chapters.map((chapter) => (
          <li key={chapter.slug}>
            <p className="flex items-start gap-2 px-2 font-serif text-base text-ink">
              <FolderIcon />
              <span>
                {messages.chapter} {chapter.number}. {chapter.title[locale]}
              </span>
            </p>
            <ul className="mt-2 space-y-1">
              {chapter.sections.map((section) => (
                <li key={section.slug}>
                  <NavLink
                    to={sectionPath(chapter.slug, section.slug)}
                    className={({ isActive }) =>
                      [
                        'flex items-baseline gap-3 rounded-xl px-3 py-2 text-left',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss',
                        isActive
                          ? 'bg-moss-soft font-semibold text-moss'
                          : 'text-ink hover:bg-paper-sunk',
                      ].join(' ')
                    }
                  >
                    <span className="w-8 shrink-0 text-xs tracking-wide">{section.number}</span>
                    <span className="text-sm">{section.title[locale]}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function FolderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 text-moss">
      <path
        d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.2l1.3 1.5H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 15.5H4A1.5 1.5 0 0 1 2.5 14z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M2.75 5.75A1.25 1.25 0 0 1 4 4.5h3.05l1.25 1.4H16a1.25 1.25 0 0 1 1.25 1.25v7.1A1.25 1.25 0 0 1 16 15.5H4a1.25 1.25 0 0 1-1.25-1.25z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}
