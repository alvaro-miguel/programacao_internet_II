import type { ReactNode } from 'react'
import type { Product } from '../types'
import { ProductCategoryRow } from './ProductCategoryRow'
import { ProductRow } from './ProductRow'

interface ProductTableProps {
  products: Product[]
  filterText: string
  inStockOnly: boolean
}

/**
 * Monta as linhas da tabela a partir da lista recebida.
 *
 * Note que a filtragem acontece aqui, mas o *estado* do filtro vive no
 * FilterableProductTable. Esse é o ponto central do exemplo: os dados descem
 * por props e os eventos sobem por callbacks ("one-way data flow").
 */
export function ProductTable({
  products,
  filterText,
  inStockOnly,
}: ProductTableProps) {
  const rows: ReactNode[] = []
  let lastCategory: string | null = null
  const normalizedFilter = filterText.trim().toLowerCase()

  for (const product of products) {
    const matchesName = product.name.toLowerCase().includes(normalizedFilter)

    if (!matchesName) continue
    if (inStockOnly && !product.stocked) continue

    // A lista já vem agrupada por categoria, então só precisamos inserir o
    // cabeçalho quando a categoria muda.
    if (product.category !== lastCategory) {
      rows.push(
        <ProductCategoryRow
          category={product.category}
          key={product.category}
        />,
      )
    }

    rows.push(<ProductRow product={product} key={product.name} />)
    lastCategory = product.category
  }

  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          Produtos disponíveis, agrupados por categoria
        </caption>
        <thead>
          <tr className="bg-slate-50">
            <th
              scope="col"
              className="px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-slate-500 uppercase"
            >
              Name
            </th>
            <th
              scope="col"
              className="px-4 py-2.5 text-right text-xs font-semibold tracking-[0.12em] text-slate-500 uppercase"
            >
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows
          ) : (
            <tr>
              <td
                colSpan={2}
                className="px-4 py-8 text-center text-sm text-slate-500"
              >
                No products match your search.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
