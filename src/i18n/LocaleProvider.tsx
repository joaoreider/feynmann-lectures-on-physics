import { useEffect, useState, type ReactNode } from 'react'
import { LocaleContext } from './locale-context.ts'
import { isLocale, messages, type Locale } from './messages.ts'

const storageKey = 'locale'

type LocaleProviderProps = {
  children: ReactNode
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(readStoredLocale)

  useEffect(() => {
    document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en'
    try {
      localStorage.setItem(storageKey, locale)
    } catch {
      // The choice still applies for this visit when storage is blocked.
    }
  }, [locale])

  return (
    <LocaleContext value={{ locale, setLocale: setLocaleState, messages: messages[locale] }}>
      {children}
    </LocaleContext>
  )
}

function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(storageKey)
    if (isLocale(stored)) return stored
  } catch {
    // Ignore storage failures and keep the default language.
  }
  return 'pt'
}
