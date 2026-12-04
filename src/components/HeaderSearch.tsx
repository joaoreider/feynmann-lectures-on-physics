import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { searchSections, sectionPath, type SectionMatch } from '../content/index.ts'
import { useLocale } from '../i18n/useLocale.ts'

export function HeaderSearch() {
  const navigate = useNavigate()
  const { locale, messages } = useLocale()
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const results = useMemo(() => searchSections(query), [query])
  const clampedIndex = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1)
  const showPanel = open && query.trim().length > 0

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  function openResult(result: SectionMatch | undefined) {
    if (!result) return
    navigate(sectionPath(result.chapter.slug, result.section.slug))
    setOpen(false)
    inputRef.current?.blur()
  }

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor={inputId} className="sr-only">
        {messages.search}
      </label>
      <SearchIcon />
      <input
        ref={inputRef}
        id={inputId}
        role="combobox"
        type="text"
        value={query}
        placeholder={messages.searchPlaceholder}
        autoComplete="off"
        spellCheck={false}
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showPanel && results[clampedIndex] ? optionId(clampedIndex) : undefined}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex(Math.min(clampedIndex + 1, Math.max(results.length - 1, 0)))
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex(Math.max(clampedIndex - 1, 0))
          } else if (event.key === 'Enter') {
            event.preventDefault()
            openResult(results[clampedIndex])
          } else if (event.key === 'Escape') {
            event.preventDefault()
            setOpen(false)
          }
        }}
        className="w-full rounded-full border border-line bg-paper py-2.5 pr-4 pl-11 text-base text-ink shadow-sm outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
      />
      {showPanel ? (
        <div className="absolute top-[calc(100%+0.5rem)] right-0 left-0 z-30 overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl">
          {results.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted">{messages.searchEmpty}</p>
          ) : (
            <ul id={listId} role="listbox" aria-label={messages.search} className="max-h-80 overflow-auto p-2">
              {results.map((result, index) => {
                const selected = index === clampedIndex
                return (
                  <li key={`${result.chapter.slug}-${result.section.slug}`} role="presentation">
                    <button
                      id={optionId(index)}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => openResult(result)}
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
                      {result.themes.length > 0 ? (
                        <span className="mt-1.5 flex flex-wrap gap-1">
                          {result.themes.slice(0, 3).map((theme) => (
                            <span
                              key={theme.id}
                              className={[
                                'rounded-full px-2 py-0.5 text-[11px] font-semibold text-moss',
                                selected ? 'bg-paper' : 'bg-moss-soft',
                              ].join(' ')}
                            >
                              {theme.label[locale]}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}

function optionId(index: number) {
  return `header-search-option-${index}`
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
    >
      <circle cx="8.5" cy="8.5" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12.5 12.5 17 17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
