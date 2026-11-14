interface ProductCategoryRowProps {
  category: string
}

/**
 * Linha de agrupamento: exibe o nome da categoria ocupando as duas colunas.
 * O `scope="colgroup"` ajuda leitores de tela a associar as linhas seguintes.
 */
export function ProductCategoryRow({ category }: ProductCategoryRowProps) {
  return (
    <tr>
      <th
        scope="colgroup"
        colSpan={2}
        className="border-y border-slate-200/80 bg-slate-100/80 px-4 py-2 text-left text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase"
      >
        {category}
      </th>
    </tr>
  )
}
