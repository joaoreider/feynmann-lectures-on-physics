import { Navigate, useParams } from 'react-router'
import { LessonLayout } from '../components/LessonLayout.tsx'
import { findSection, homePath } from '../content/index.ts'

export function LessonPage() {
  const { chapterSlug = '', sectionSlug = '' } = useParams()
  const match = findSection(chapterSlug, sectionSlug)

  if (!match) return <Navigate to={homePath} replace />

  return <LessonLayout chapter={match.chapter} section={match.section} />
}
