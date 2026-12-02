import { useEffect, useState } from 'react'
import type { Chapter, Section } from '../content/types.ts'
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

  useEffect(() => {
    document.title = `${section.title} · Lições de Física do Feynman`
    window.scrollTo(0, 0)
  }, [section.slug, section.title])

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink lg:h-dvh">
      <Header onSearch={() => setSearchOpen(true)} />
      <div className="grid flex-1 gap-3 px-3 pb-3 lg:min-h-0 lg:grid-cols-[272px_minmax(0,1fr)_336px] lg:overflow-hidden">
        <Sidebar />
        <main className="flex min-h-[70vh] flex-col rounded-2xl border border-line bg-paper px-5 py-6 sm:px-8 lg:min-h-0 lg:overflow-auto">
          <p className="text-xs font-semibold tracking-[0.16em] text-moss uppercase">
            Seção {section.number}
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-balance text-ink sm:text-4xl">
            {section.title}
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
