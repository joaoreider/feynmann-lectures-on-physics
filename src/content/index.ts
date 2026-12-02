import { atomosEmMovimento } from './chapters/01-atomos-em-movimento.ts'
import type { Chapter, Section } from './types.ts'

/**
 * Cada capítulo é um arquivo em ./chapters e entra nesta lista.
 * A sidebar, as rotas e a busca leem só daqui.
 */
export const chapters: readonly Chapter[] = [atomosEmMovimento]

export type SectionMatch = {
  chapter: Chapter
  section: Section
}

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

export function searchSections(query: string): SectionMatch[] {
  const needle = normalize(query.trim())
  const matches: SectionMatch[] = []

  for (const chapter of chapters) {
    for (const section of chapter.sections) {
      const haystack = normalize(
        [
          section.number,
          section.title.pt,
          section.title.en,
          chapter.title.pt,
          chapter.title.en,
          ...section.summary.pt,
          ...section.summary.en,
        ].join(' '),
      )
      if (needle.length === 0 || haystack.includes(needle)) {
        matches.push({ chapter, section })
      }
    }
  }

  return matches
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
