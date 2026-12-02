import { RouterProvider } from 'react-router'
import { LocaleProvider } from './i18n/LocaleProvider.tsx'
import { router } from './router.tsx'

export default function App() {
  return (
    <LocaleProvider>
      <RouterProvider router={router} />
    </LocaleProvider>
  )
}
