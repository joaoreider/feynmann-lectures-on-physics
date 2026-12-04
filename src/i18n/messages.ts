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
  hypothesisSceneLabel: string
  agitation: string
  statesSceneLabel: string
  ice: string
  liquid: string
  vapor: string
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
    stagePlaceholder: 'A visualização 3D desta seção entra aqui',
    hypothesisSceneLabel:
      'Átomos em movimento perpétuo: atraem-se quando afastados e repelem-se quando apertados. O controle de agitação começa no meio. Arraste um átomo; arraste o fundo para orbitar.',
    agitation: 'Agitação',
    statesSceneLabel:
      'Água nos três estados: gelo em rede com ângulo de 105°, líquido escorregando, vapor com muito espaço vazio. Arraste cada painel para orbitar.',
    ice: 'Gelo',
    liquid: 'Líquido',
    vapor: 'Vapor',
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
    stagePlaceholder: 'The 3D visualization for this section goes here',
    hypothesisSceneLabel:
      'Atoms in perpetual motion: they attract when a little apart and repel when squeezed. The agitation control starts in the middle. Drag an atom; drag the background to orbit.',
    agitation: 'Agitation',
    statesSceneLabel:
      'Water in three states: ice in a lattice with a 105° angle, liquid sliding, vapor with lots of empty space. Drag each panel to orbit.',
    ice: 'Ice',
    liquid: 'Liquid',
    vapor: 'Vapor',
    searchTitle: 'Search sections',
    searchPlaceholder: 'Title or summary text',
    searchHint: 'Esc closes',
    searchEmpty: 'No sections found.',
  },
}

export function isLocale(value: string | null): value is Locale {
  return value === 'pt' || value === 'en'
}
