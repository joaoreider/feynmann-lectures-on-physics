import { Navigate, createBrowserRouter } from 'react-router'
import { homePath } from './content/index.ts'
import { LessonPage } from './pages/LessonPage.tsx'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to={homePath} replace /> },
  { path: '/:chapterSlug/:sectionSlug', element: <LessonPage /> },
  { path: '*', element: <Navigate to={homePath} replace /> },
])
