import type { ChangeEvent } from 'react'

interface SearchBarProps {
  /** Texto digitado pelo usuário (estado controlado pelo componente pai). */
  filterText: string
  /** Se o checkbox "only show products in stock" está marcado. */
  inStockOnly: boolean
  /** Callback chamado a cada tecla digitada. */
  onFilterTextChange: (filterText: string) => void
  /** Callback chamado ao marcar/desmarcar o checkbox. */
  onInStockOnlyChange: (inStockOnly: boolean) => void
}

export function SearchBar({
  filterText,
  inStockOnly,
  onFilterTextChange,
  onInStockOnlyChange,
}: SearchBarProps) {
  function handleFilterTextChange(event: ChangeEvent<HTMLInputElement>) {
    onFilterTextChange(event.target.value)
  }

  function handleInStockChange(event: ChangeEvent<HTMLInputElement>) {
    onInStockOnlyChange(event.target.checked)
  }

  return (
    <form
      className="space-y-3"
      // O formulário não envia nada: evitamos o reload da página no Enter.
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-400"
        >
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="m13 13 4 4" strokeLinecap="round" />
        </svg>
        <input
          id="product-search"
          type="search"
          value={filterText}
          onChange={handleFilterTextChange}
          placeholder="Search..."
          aria-label="Search products by name"
          autoComplete="off"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:outline-none"
        />
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600 select-none">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={handleInStockChange}
          className="size-4 cursor-pointer rounded border-slate-300 accent-indigo-600"
        />
        Only show products in stock
      </label>
    </form>
  )
}
