import { use } from 'react'
import { LocaleContext } from './locale-context.ts'

export function useLocale() {
  const value = use(LocaleContext)
  if (!value) {
    throw new Error('useLocale deve ficar dentro de LocaleProvider.')
  }
  return value
}
