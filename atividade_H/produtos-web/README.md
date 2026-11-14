# produtos-web

Implementação do exemplo **“Thinking in React”** da documentação oficial do React
([react.dev/learn/thinking-in-react](https://react.dev/learn/thinking-in-react)):
uma tabela de produtos com busca por nome e filtro “somente em estoque”.

Projeto criado com **Vite + React + TypeScript** e estilizado com **Tailwind CSS v4**.

![Preview da aplicação](docs/preview.png)

> **Deploy:** _preencher com o link após publicar na Vercel/Netlify_
> **Repositório:** _preencher com o link do GitHub_

---

## 1. Stack utilizada

| Tecnologia | Versão | Papel no projeto |
| --- | --- | --- |
| [React](https://react.dev) | 19 | Biblioteca de UI (componentes + estado) |
| [Vite](https://vite.dev) | 8 | Dev server, HMR e build de produção |
| [TypeScript](https://www.typescriptlang.org) | 7 (`strict`) | Tipagem de props, estado e dados |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Estilização por classes utilitárias (plugin oficial do Vite) |
| [Oxlint](https://oxc.rs) | 1 | Lint rápido do código |

## 2. Como rodar localmente

Requisitos: **Node.js 20.19+ ou 22.12+** e npm.

```bash
cd produtos-web
npm install
npm run dev        # http://localhost:5173
```

Outros scripts:

```bash
npm run build      # checagem de tipos (tsc -b) + build em dist/
npm run preview    # serve o build de produção
npm run lint       # oxlint
npm run typecheck  # apenas a checagem de tipos
```

## 3. Estrutura do projeto

```text
produtos-web/
├── index.html                      # HTML raiz (lang="pt-BR", título, meta description)
├── vite.config.ts                  # plugins: react + tailwindcss
├── tsconfig.app.json               # TS estrito para o código da aplicação
├── public/
│   └── favicon.svg                 # ícone (SVG inline, sem dependência externa)
├── src/
│   ├── main.tsx                    # ponto de entrada (createRoot + StrictMode)
│   ├── App.tsx                     # layout da página (header, main, footer)
│   ├── index.css                   # @import "tailwindcss" + estilos base
│   ├── types.ts                    # interface Product (modelo de domínio)
│   ├── data/
│   │   └── products.ts             # mock de dados do exemplo oficial
│   └── components/
│       ├── FilterableProductTable.tsx  # dono do estado (filterText, inStockOnly)
│       ├── SearchBar.tsx               # input de busca + checkbox de estoque
│       ├── ProductTable.tsx            # monta as linhas e aplica os filtros
│       ├── ProductCategoryRow.tsx      # linha de categoria (colSpan = 2)
│       └── ProductRow.tsx              # linha de produto (nome em vermelho se esgotado)
└── docs/
    ├── preview.png                 # print da aplicação
    └── relato-de-aprendizado.md    # roteiro para escrever o relato à mão
```

## 4. Correspondência com os 5 passos do artigo

O artigo divide o trabalho em cinco etapas. Elas aparecem no código assim:

| Passo do artigo | Onde está no projeto |
| --- | --- |
| **1. Quebrar a UI em uma hierarquia de componentes** | `FilterableProductTable` → `SearchBar` + `ProductTable` → `ProductCategoryRow` + `ProductRow` |
| **2. Construir uma versão estática** | `ProductRow` e `ProductCategoryRow` são componentes “burros”: recebem props e só renderizam |
| **3. Encontrar a representação mínima do estado** | Apenas dois estados em `FilterableProductTable`: `filterText: string` e `inStockOnly: boolean` |
| **4. Identificar onde o estado deve morar** | O estado fica no ancestral comum mais próximo (`FilterableProductTable`), que o repassa a `SearchBar` e `ProductTable` |
| **5. Adicionar fluxo de dados inverso** | `SearchBar` recebe `onFilterTextChange` / `onInStockOnlyChange` e chama esses callbacks; o pai atualiza o estado |

### Por que o estado fica em `FilterableProductTable`?

Porque tanto a barra de busca (que **escreve** no filtro) quanto a tabela (que **lê** o filtro)
precisam do mesmo dado. Subir o estado para o ancestral comum mais próximo evita duplicação e
mantém o fluxo unidirecional: **dados descem por props, eventos sobem por callbacks**.

## 5. Tipagem (TypeScript)

- `src/types.ts` define `Product` com os quatro campos do exemplo: `name`, `price`, `stocked`, `category`.
  O array em `src/data/products.ts` é declarado como `Product[]`, então qualquer produto incompleto ou
  com tipo errado quebra o build.
- Cada componente declara uma `interface ...Props` com os tipos exatos que recebe. Exemplo:
  `onFilterTextChange: (filterText: string) => void` — o compilador impede passar um handler incompatível.
- `useState<string>('')` e `useState<boolean>(false)` deixam explícito o tipo do estado.
- `const rows: ReactNode[] = []` tipa o array heterogêneo de linhas (categoria ou produto).
- Opções extras ativadas em `tsconfig.app.json`: `strict`, `noUncheckedIndexedAccess`,
  `noUnusedLocals`, `noUnusedParameters`, `noImplicitOverride`, `erasableSyntaxOnly`.
- Note o uso de `import type { Product } from '../types'`: `verbatimModuleSyntax` está ligado,
  então importações que existem só em tempo de compilação precisam do `import type`.

## 6. CSS com Tailwind CSS v4

A integração usa o plugin oficial, sem `tailwind.config.js` e sem PostCSS:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

```css
/* src/index.css */
@import 'tailwindcss';

@theme {
  /* customizações do tema ficam aqui, em CSS puro */
}
```

Escolhas de estilo: card branco com `ring`/`shadow`, tabela com linhas de categoria em
`bg-slate-100` e nome em `text-rose-600` quando o produto está esgotado — como no exemplo original.
O layout é responsivo (`max-w-3xl`, `sm:` breakpoints) e o input tem `aria-label`; a tabela tem
`<caption>` para leitores de tela.

## 7. Deploy

O build é totalmente estático (`dist/`), então não precisa de servidor.

### Opção A — Vercel (recomendada)

1. Crie um repositório no GitHub e envie o código (seção 8).
2. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório.
3. A Vercel detecta o Vite automaticamente. Confirme:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Clique em **Deploy**. Ao final você recebe uma URL `https://produtos-web-xxxx.vercel.app`.

> Em `Settings → General → Root Directory`, selecione `produtos-web` **caso** o repositório
> contenha a pasta do projeto dentro de outra pasta.

### Opção B — Netlify

1. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → GitHub.
2. Configuração de build: `npm run build` · **Publish directory:** `dist`.
3. **Deploy site**.
   (Alternativa manual: `npm run build` e arraste a pasta `dist` para
   [app.netlify.com/drop](https://app.netlify.com/drop).)

### Checklist pós-deploy

- [ ] A página abre e a tabela mostra os 6 produtos (2 categorias).
- [ ] Digitar “ma” na busca deixa apenas Maçã e Maracujá.
- [ ] Marcar “Only show products in stock” remove Maracujá.
- [ ] Maracujá e Abóbora aparecem em vermelho (fora de estoque).
- [ ] Abrir a URL no celular: layout continua legível (sem rolagem horizontal).

## 8. Enviar para o GitHub

```bash
cd produtos-web
git init
git add .
git commit -m "feat: implementa o exemplo Thinking in React com Vite, TypeScript e Tailwind"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/produtos-web.git
git push -u origin main
```

## 9. Tradução dos dados (pt-BR)

Os **dados** já estão em português do Brasil (`src/data/products.ts`), mantendo a mesma ordem e os
mesmos preços/estoque do exemplo original:

| Original (react.dev) | pt-BR no projeto |
| --- | --- |
| Fruits | Frutas |
| Vegetables | Vegetais |
| Apple | Maçã |
| Dragonfruit | Pitaia |
| Passionfruit | Maracujá |
| Spinach | Espinafre |
| Pumpkin | Abóbora |
| Peas | Ervilha |

Os **rótulos da interface** (`Search...`, `Only show products in stock`, `Name`, `Price`) continuam em
inglês para permanecerem idênticos ao exemplo da documentação. Se quiser traduzi-los também:

| Arquivo | De | Para |
| --- | --- | --- |
| `SearchBar.tsx` | `Search...` | `Buscar...` |
| `SearchBar.tsx` | `Only show products in stock` | `Mostrar apenas produtos em estoque` |
| `ProductTable.tsx` | `Name` / `Price` | `Nome` / `Preço` |
| `ProductTable.tsx` | `No products match your search.` | `Nenhum produto encontrado.` |

Ao renomear categorias, mantenha os produtos agrupados: a tabela só cria um cabeçalho de categoria
quando ela **muda** em relação ao item anterior.

## 10. Ir além (opcional): backend REST + Docker na Render

O projeto já está preparado para consumir uma API: basta trocar a constante `PRODUCTS` por um
`fetch` e guardar o resultado em estado.

Esboço do fluxo:

```ts
// src/hooks/useProducts.ts
import { useEffect, useState } from 'react'
import type { Product } from '../types'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${import.meta.env.VITE_API_URL}/products`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<Product[]>
      })
      .then(setProducts)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(err instanceof Error ? err.message : 'Erro desconhecido')
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [])

  return { products, loading, error }
}
```

Crie um `.env` com `VITE_API_URL=https://sua-api.onrender.com` (e a mesma variável no painel da
Vercel, em *Environment Variables*). No backend, lembre-se de liberar CORS para o domínio do front.
