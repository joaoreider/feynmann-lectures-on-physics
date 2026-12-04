import type { ReactNode } from 'react'

export function SceneLegend({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      className="pointer-events-none absolute top-4 left-4 z-10 max-w-[17rem] rounded-xl border border-line bg-paper/90 px-4 py-3 shadow-sm backdrop-blur-sm"
      aria-label={label}
    >
      {children}
    </div>
  )
}

export function MoleculeLegend({
  formula,
  name,
  parts,
}: {
  formula: string
  name?: string
  parts: ReadonlyArray<{ color: string; label: string }>
}) {
  return (
    <div>
      <p className="text-sm text-ink">
        <span className="font-semibold">{formula}</span>
        {name ? <span className="text-muted"> {name}</span> : null}
      </p>
      <ul className="mt-1.5 flex flex-col gap-1">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2 text-sm text-ink">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full border border-ink/20"
              style={{ backgroundColor: part.color }}
            />
            {part.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
