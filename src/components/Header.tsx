type HeaderProps = {
  onSearch: () => void
}

export function Header({ onSearch }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <AtomMark />
        <p className="truncate font-serif text-lg text-ink sm:text-xl">
          Lições de Física do Feynman
        </p>
      </div>
      <button
        type="button"
        onClick={onSearch}
        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-sm text-ink shadow-sm hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
      >
        <SearchIcon />
        Buscar
      </button>
    </header>
  )
}

function AtomMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="size-9 shrink-0 rounded-xl bg-paper"
    >
      <ellipse cx="16" cy="16" rx="11" ry="4.5" fill="none" stroke="#241f1a" strokeWidth="1.4" />
      <ellipse
        cx="16"
        cy="16"
        rx="11"
        ry="4.5"
        fill="none"
        stroke="#241f1a"
        strokeWidth="1.4"
        transform="rotate(60 16 16)"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="11"
        ry="4.5"
        fill="none"
        stroke="#241f1a"
        strokeWidth="1.4"
        transform="rotate(120 16 16)"
      />
      <circle cx="16" cy="16" r="2.2" fill="#246246" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-muted">
      <circle cx="8.5" cy="8.5" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12.5 12.5 17 17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
