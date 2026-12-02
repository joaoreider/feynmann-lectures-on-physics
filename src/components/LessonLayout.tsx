import { useEffect, useState } from 'react'
import type { Chapter, Section } from '../content/types.ts'
import { useLocale } from '../i18n/useLocale.ts'
import { Header } from './Header.tsx'
import { SearchDialog } from './SearchDialog.tsx'
import { Sidebar } from './Sidebar.tsx'
import { Stage } from './Stage.tsx'
import { Summary } from './Summary.tsx'

type LessonLayoutProps = {
  chapter: Chapter
  section: Section
}

export function LessonLayout({ chapter, section }: LessonLayoutProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const { locale, messages } = useLocale()
  const title = section.title[locale]

  useEffect(() => {
    document.title = `${title} · ${messages.courseTitle}`
  }, [title, messages.courseTitle])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [section.slug])

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink lg:h-dvh">
      <Header onSearch={() => setSearchOpen(true)} />
      <div className="grid flex-1 gap-4 px-5 pb-5 sm:px-8 sm:pb-8 lg:min-h-0 lg:grid-cols-[272px_minmax(0,1fr)_336px] lg:overflow-hidden lg:px-10 lg:pb-10">
        <Sidebar />
        <main className="flex min-h-[70vh] flex-col rounded-2xl border border-line bg-paper px-5 py-6 sm:px-8 lg:min-h-0 lg:overflow-auto">
          <p className="text-xs font-semibold tracking-[0.16em] text-moss uppercase">
            {messages.section} {section.number}
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-balance text-ink sm:text-4xl">
            {title}
          </h1>
          <div className="mt-6 flex min-h-80 flex-1">
            <Stage chapter={chapter} />
          </div>
        </main>
        <Summary section={section} />
      </div>
      {searchOpen ? <SearchDialog onClose={() => setSearchOpen(false)} /> : null}
    </div>
  )
}
