import { atomosEmMovimento } from './chapters/01-atomos-em-movimento.ts'
import { assertSectionThemes, searchSections as rankSections, type SectionMatch } from './search.ts'
import type { Chapter } from './types.ts'

/**
 * Cada capítulo é um arquivo em ./chapters e entra nesta lista.
 * A sidebar, as rotas e a busca leem só daqui.
 */
export const chapters: readonly Chapter[] = [atomosEmMovimento]

export type { SectionMatch }

const openingChapter = chapters[0]
const openingSection = openingChapter?.sections[0]

if (!openingChapter || !openingSection) {
  throw new Error('O registro de capítulos precisa ter ao menos uma seção.')
}

export function sectionPath(chapterSlug: string, sectionSlug: string) {
  return `/${chapterSlug}/${sectionSlug}`
}

export const homePath = sectionPath(openingChapter.slug, openingSection.slug)

export function findSection(chapterSlug: string, sectionSlug: string) {
  const chapter = chapters.find((item) => item.slug === chapterSlug)
  const section = chapter?.sections.find((item) => item.slug === sectionSlug)
  if (!chapter || !section) return null
  return { chapter, section }
}

assertSectionThemes(chapters)

export function searchSections(query: string): SectionMatch[] {
  return rankSections(chapters, query)
}
