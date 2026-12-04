import type { ComponentType } from 'react'
import type { Locale } from '../i18n/messages.ts'

export type LocalizedText = Record<Locale, string>
export type LocalizedParagraphs = Record<Locale, readonly string[]>

export type Section = {
  number: string
  slug: string
  title: LocalizedText
  summary: LocalizedParagraphs
  /** Temas centrais. Os ids vêm de src/content/themes.ts. */
  themes: readonly string[]
  /** Temas próximos: a busca também os encontra, com menos peso. */
  relatedThemes?: readonly string[]
  /** Cena 3D da seção. Sem ela, o palco mostra o placeholder. */
  visualization?: ComponentType
}

export type Chapter = {
  number: string
  slug: string
  title: LocalizedText
  sections: readonly Section[]
}
