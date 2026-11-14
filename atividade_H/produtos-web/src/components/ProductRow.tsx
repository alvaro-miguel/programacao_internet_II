import type { Product } from '../types'

interface ProductRowProps {
  product: Product
}

/**
 * Uma linha de produto. Seguindo o exemplo da documentação, o nome fica em
 * vermelho quando o item não está em estoque.
 */
export function ProductRow({ product }: ProductRowProps) {
  const name = product.stocked ? (
    <span className="font-medium text-slate-800">{product.name}</span>
  ) : (
    <span className="font-medium text-rose-600">{product.name}</span>
  )

  return (
    <tr className="transition-colors hover:bg-indigo-50/40">
      <td className="px-4 py-2.5 text-sm">{name}</td>
      <td className="px-4 py-2.5 text-right text-sm tabular-nums text-slate-600">
        {product.price}
      </td>
    </tr>
  )
}
