import { FilterableProductTable } from "./components/FilterableProductTable";
import { PRODUCTS } from "./data/products";

export default function App() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-8 text-center sm:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200/80 backdrop-blur">
          <span className="size-1.5 rounded-full bg-indigo-500" />
          react.dev · Thinking in React
        </span>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Produtos
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          O clássico exemplo da tabela de produtos filtrável, implementado com
          Vite, React, TypeScript e Tailwind CSS.
        </p>
      </header>

      <main className="flex-1">
        <FilterableProductTable products={PRODUCTS} />
      </main>

      <footer className="mt-10 space-y-2 text-center text-xs text-slate-500">
        <p>
          Baseado em{" "}
          <a
            href="https://react.dev/learn/thinking-in-react"
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-4 transition-colors hover:text-indigo-800 hover:decoration-indigo-400"
          >
            react.dev/learn/thinking-in-react
          </a>
        </p>
        <p className="text-slate-400">
          6 produtos · 2 categorias · estado controlado por{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
            useState
          </code>
        </p>
      </footer>
    </div>
  );
}
