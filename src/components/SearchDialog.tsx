import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { searchSections, sectionPath } from '../content/index.ts'
import { useLocale } from '../i18n/useLocale.ts'

type SearchDialogProps = {
  onClose: () => void
}

export function SearchDialog({ onClose }: SearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const closedByCleanup = useRef(false)
  const navigate = useNavigate()
  const { locale, messages } = useLocale()
  const titleId = useId()
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const results = useMemo(() => searchSections(query), [query])
  const clampedIndex = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    inputRef.current?.focus()
    return () => {
      if (!dialog.open) return
      closedByCleanup.current = true
      dialog.close()
    }
  }, [])

  function handleDialogClose() {
    if (closedByCleanup.current) {
      closedByCleanup.current = false
      return
    }
    onClose()
  }

  function openResult(index: number) {
    const result = results[index]
    if (!result) return
    navigate(sectionPath(result.chapter.slug, result.section.slug))
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-line bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/45"
      onClose={handleDialogClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          setActiveIndex(Math.min(clampedIndex + 1, Math.max(results.length - 1, 0)))
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          setActiveIndex(Math.max(clampedIndex - 1, 0))
        } else if (event.key === 'Enter') {
          event.preventDefault()
          openResult(clampedIndex)
        } else if (event.key === 'Escape') {
          event.preventDefault()
          dialogRef.current?.close()
        }
      }}
    >
      <form
        className="border-b border-line px-4 py-4"
        onSubmit={(event) => {
          event.preventDefault()
          openResult(clampedIndex)
        }}
      >
        <label id={titleId} htmlFor={inputId} className="text-sm font-semibold text-ink">
          {messages.searchTitle}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          placeholder={messages.searchPlaceholder}
          autoComplete="off"
          className="mt-2 w-full rounded-xl border border-line bg-paper-sunk px-3 py-2 text-base text-ink outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
        />
        <p className="mt-2 text-xs text-muted">{messages.searchHint}</p>
      </form>
      {results.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted">{messages.searchEmpty}</p>
      ) : (
        <ul className="max-h-80 overflow-auto p-2">
          {results.map((result, index) => {
            const selected = index === clampedIndex
            return (
              <li key={`${result.chapter.slug}-${result.section.slug}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => openResult(index)}
                  className={[
                    'flex w-full flex-col rounded-xl px-3 py-2 text-left',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss',
                    selected ? 'bg-moss-soft' : 'hover:bg-paper-sunk',
                  ].join(' ')}
                >
                  <span className="text-sm font-semibold text-ink">
                    {result.section.number} {result.section.title[locale]}
                  </span>
                  <span className="text-xs text-muted">
                    {messages.chapter} {result.chapter.number} · {result.chapter.title[locale]}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </dialog>
  )
}
