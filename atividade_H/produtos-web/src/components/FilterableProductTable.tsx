import { useState } from 'react'
import type { Product } from '../types'
import { ProductTable } from './ProductTable'
import { SearchBar } from './SearchBar'

interface FilterableProductTableProps {
  products: Product[]
}

/**
 * Componente "dono" do estado da tela (o mais próximo ancestral comum).
 *
 * Estado: `filterText` e `inStockOnly`.
 * Dados: `products` chegam via props.
 * Fluxo: estado desce para SearchBar/ProductTable; alterações sobem por
 *        callbacks até este componente, que chama o setter.
 */
export function FilterableProductTable({
  products,
}: FilterableProductTableProps) {
  const [filterText, setFilterText] = useState<string>('')
  const [inStockOnly, setInStockOnly] = useState<boolean>(false)

  return (
    <section className="rounded-2xl bg-white p-5 shadow-xl shadow-slate-900/5 ring-1 ring-slate-900/5 sm:p-7">
      <SearchBar
        filterText={filterText}
        inStockOnly={inStockOnly}
        onFilterTextChange={setFilterText}
        onInStockOnlyChange={setInStockOnly}
      />
      <ProductTable
        products={products}
        filterText={filterText}
        inStockOnly={inStockOnly}
      />
    </section>
  )
}
