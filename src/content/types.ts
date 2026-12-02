import type { ComponentType } from 'react'

export type Section = {
  number: string
  slug: string
  title: string
  summary: readonly string[]
}

export type Chapter = {
  number: string
  slug: string
  title: string
  sections: readonly Section[]
  /** Cena 3D do capítulo. Sem ela, o palco mostra o placeholder. */
  visualization?: ComponentType
}
