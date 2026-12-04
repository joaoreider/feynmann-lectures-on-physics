import type { ComponentType } from 'react'
import type { Locale } from '../i18n/messages.ts'

export type LocalizedText = Record<Locale, string>
export type LocalizedParagraphs = Record<Locale, readonly string[]>

export type Section = {
  number: string
  slug: string
  title: LocalizedText
  summary: LocalizedParagraphs
  /** Cena 3D da seção. Sem ela, o palco mostra o placeholder. */
  visualization?: ComponentType
}

export type Chapter = {
  number: string
  slug: string
  title: LocalizedText
  sections: readonly Section[]
}
