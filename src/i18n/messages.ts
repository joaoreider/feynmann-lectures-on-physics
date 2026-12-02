export const locales = ['pt', 'en'] as const

export type Locale = (typeof locales)[number]

export type Messages = {
  courseTitle: string
  search: string
  languageLabel: string
  portuguese: string
  english: string
  chapters: string
  chapter: string
  summary: string
  section: string
  stagePlaceholder: string
  searchTitle: string
  searchPlaceholder: string
  searchHint: string
  searchEmpty: string
}

export const messages: Record<Locale, Messages> = {
  pt: {
    courseTitle: 'Lições de Física do Feynman',
    search: 'Buscar',
    languageLabel: 'Idioma',
    portuguese: 'Português',
    english: 'English',
    chapters: 'Capítulos',
    chapter: 'Capítulo',
    summary: 'Resumo',
    section: 'Seção',
    stagePlaceholder: 'A visualização 3D deste capítulo entra aqui',
    searchTitle: 'Buscar nas seções',
    searchPlaceholder: 'Título ou texto do resumo',
    searchHint: 'Esc fecha',
    searchEmpty: 'Nenhuma seção encontrada.',
  },
  en: {
    courseTitle: 'The Feynman Lectures on Physics',
    search: 'Search',
    languageLabel: 'Language',
    portuguese: 'Português',
    english: 'English',
    chapters: 'Chapters',
    chapter: 'Chapter',
    summary: 'Summary',
    section: 'Section',
    stagePlaceholder: 'The 3D visualization for this chapter goes here',
    searchTitle: 'Search sections',
    searchPlaceholder: 'Title or summary text',
    searchHint: 'Esc closes',
    searchEmpty: 'No sections found.',
  },
}

export function isLocale(value: string | null): value is Locale {
  return value === 'pt' || value === 'en'
}
