import { useId, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { chapters, sectionPath } from '../content/index.ts'
import type { Chapter } from '../content/types.ts'
import { useLocale } from '../i18n/useLocale.ts'

export function Sidebar() {
  const { messages } = useLocale()
  const location = useLocation()
  const [trackedPath, setTrackedPath] = useState(location.pathname)
  const [openBySlug, setOpenBySlug] = useState<Record<string, boolean>>(() =>
    openChaptersForPath(location.pathname),
  )

  if (location.pathname !== trackedPath) {
    setTrackedPath(location.pathname)
    const activeSlug = chapterSlugForPath(location.pathname)
    if (activeSlug) {
      setOpenBySlug((current) => ({ ...current, [activeSlug]: true }))
    }
  }

  function toggleChapter(slug: string) {
    setOpenBySlug((current) => ({ ...current, [slug]: !current[slug] }))
  }

  return (
    <nav
      aria-label={messages.chapters}
      className="rounded-2xl border border-line bg-paper px-3 py-4 lg:overflow-auto"
    >
      <p className="px-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">
        {messages.chapters}
      </p>
      <ul className="mt-3 space-y-2">
        {chapters.map((chapter) => (
          <ChapterFolder
            key={chapter.slug}
            chapter={chapter}
            open={openBySlug[chapter.slug] ?? false}
            onToggle={() => toggleChapter(chapter.slug)}
          />
        ))}
      </ul>
    </nav>
  )
}

function ChapterFolder({
  chapter,
  open,
  onToggle,
}: {
  chapter: Chapter
  open: boolean
  onToggle: () => void
}) {
  const { locale, messages } = useLocale()
  const panelId = useId()

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-start gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
      >
        <Chevron open={open} />
        <FolderIcon />
        <span className="font-serif text-base text-ink">
          {messages.chapter} {chapter.number}. {chapter.title[locale]}
        </span>
      </button>
      <div
        id={panelId}
        className={[
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        ].join(' ')}
      >
        <div className="overflow-hidden" inert={!open}>
          <ul className="mt-1 ml-3 space-y-1 border-l border-line py-1 pl-2">
            {chapter.sections.map((section) => (
              <li key={section.slug}>
                <NavLink
                  to={sectionPath(chapter.slug, section.slug)}
                  className={({ isActive }) =>
                    [
                      'flex items-baseline gap-3 rounded-xl px-3 py-2 text-left',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss',
                      isActive ? 'bg-moss-soft font-semibold text-moss' : 'text-ink hover:bg-paper-sunk',
                    ].join(' ')
                  }
                >
                  <span className="w-8 shrink-0 text-xs tracking-wide">{section.number}</span>
                  <span className="text-sm">{section.title[locale]}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  )
}

function openChaptersForPath(pathname: string) {
  const slug = chapterSlugForPath(pathname)
  return slug ? { [slug]: true } : {}
}

function chapterSlugForPath(pathname: string) {
  return chapters.find((chapter) =>
    chapter.sections.some((section) => sectionPath(chapter.slug, section.slug) === pathname),
  )?.slug
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={[
        'mt-1.5 size-3.5 shrink-0 text-muted transition-transform duration-300 ease-out motion-reduce:transition-none',
        open ? 'rotate-0' : '-rotate-90',
      ].join(' ')}
    >
      <path
        d="M5 7.5 10 12.5 15 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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
