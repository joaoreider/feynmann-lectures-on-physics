import type { Chapter, Section } from './types.ts'
import { type Concept, conceptById, concepts } from './themes.ts'

export type SectionMatch = {
  chapter: Chapter
  section: Section
  themes: readonly Concept[]
}

const stopwords = new Set([
  'a',
  'o',
  'os',
  'as',
  'e',
  'em',
  'na',
  'no',
  'nas',
  'nos',
  'de',
  'da',
  'do',
  'das',
  'dos',
  'um',
  'uma',
  'que',
  'se',
  'por',
  'com',
  'para',
  'como',
  'ou',
  'the',
  'of',
  'an',
  'in',
  'on',
  'to',
  'and',
  'or',
  'for',
  'is',
  'are',
  'by',
  'it',
])

export function searchSections(chapters: readonly Chapter[], query: string): SectionMatch[] {
  const normalized = normalize(query.trim())
  if (!normalized) return []

  const tokens = normalized.split(/[^a-z0-9]+/).filter((token) => token.length >= 2 && !stopwords.has(token))
  if (tokens.length === 0) return []

  const sought = concepts.filter((concept) => conceptMatches(normalized, tokens, concept))
  const ranked: { match: SectionMatch; score: number; order: number }[] = []
  let order = 0

  for (const chapter of chapters) {
    for (const section of chapter.sections) {
      order += 1
      const primary = new Set(section.themes)
      const related = new Set((section.relatedThemes ?? []).filter((id) => !primary.has(id)))
      const matchedThemes: Concept[] = []
      let score = 0

      for (const concept of sought) {
        if (primary.has(concept.id)) {
          score += 12
          matchedThemes.push(concept)
        } else if (related.has(concept.id)) {
          score += 5
          matchedThemes.push(concept)
        }
      }

      const titleWords = words(
        [section.title.pt, section.title.en].join(' '),
      )
      const summaryWords = words([...section.summary.pt, ...section.summary.en].join(' '))
      const titleText = normalize(`${section.title.pt} ${section.title.en}`)
      const summaryText = normalize(`${section.summary.pt.join(' ')} ${section.summary.en.join(' ')}`)

      if (includesPhrase(titleText, normalized)) score += 10
      else score += tokens.filter((token) => titleWords.some((word) => tokenMatches(token, word))).length * 4

      if (includesPhrase(summaryText, normalized)) score += 3
      else score += tokens.filter((token) => summaryWords.some((word) => tokenMatches(token, word))).length

      if (score <= 0) continue

      ranked.push({
        order,
        score,
        match: { chapter, section, themes: matchedThemes },
      })
    }
  }

  ranked.sort((a, b) => b.score - a.score || a.order - b.order)
  return ranked.map((item) => item.match)
}

export function assertSectionThemes(chapters: readonly Chapter[]) {
  for (const chapter of chapters) {
    for (const section of chapter.sections) {
      for (const id of [...section.themes, ...(section.relatedThemes ?? [])]) {
        if (!conceptById(id)) {
          throw new Error(`A seção ${section.number} usa o tema desconhecido "${id}".`)
        }
      }
    }
  }
}

function conceptMatches(query: string, tokens: readonly string[], concept: Concept) {
  return concept.terms.some((raw) => {
    const term = normalize(raw)
    if (term.includes(' ')) return includesPhrase(query, term)
    return tokens.some((token) => tokenMatches(token, term))
  })
}

function tokenMatches(token: string, term: string) {
  if (token === term) return true
  const stemmedToken = stem(token)
  const stemmedTerm = stem(term)
  if (stemmedToken === stemmedTerm) return true
  if (stemmedToken.length >= 4 && stemmedTerm.length >= 4) {
    return stemmedToken.startsWith(stemmedTerm) || stemmedTerm.startsWith(stemmedToken)
  }
  return false
}

function stem(value: string) {
  if (value.length <= 3) return value
  return value.replace(/oes$/, 'ao').replace(/aes$/, 'ao').replace(/s$/, '')
}

function words(value: string) {
  return normalize(value)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 2)
}

function includesPhrase(haystack: string, phrase: string) {
  if (phrase.length < 2) return false
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(haystack)
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
