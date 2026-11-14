# Relato de Aprendizado — roteiro para a versão manuscrita

> Este arquivo é só um **roteiro de apoio**. O relato entregue deve ser **manuscrito, com cerca de
> uma página**. Use as perguntas abaixo como guia — escreva com suas palavras, contando o que
> aconteceu *neste* projeto. Um relato autêntico vale mais do que um texto pronto.

---

## Estrutura sugerida (1 página)

### 1. O que foi feito (4–6 linhas)
- Implementei o exemplo **“Thinking in React”** da documentação do React.
- Criei o projeto `produtos-web` com **Vite + React + TypeScript**, estilizado com **Tailwind CSS**.
- Aplicação publicada em \_\_\_\_\_\_\_\_\_\_ (Vercel ou Netlify); código em \_\_\_\_\_\_\_\_\_\_.
- A tela tem uma tabela com produtos agrupados por categoria, busca por nome e filtro de estoque.

### 2. Principais aprendizados (8–12 linhas)
Sugestões de pontos que você provavelmente vivenciou — escolha os que fizerem sentido:

- **Decomposição em componentes**: percebi que dividir a tela em `FilterableProductTable`,
  `SearchBar`, `ProductTable`, `ProductCategoryRow` e `ProductRow` deixou cada arquivo pequeno e com
  uma responsabilidade clara.
- **Estado mínimo**: entendi que não preciso guardar a lista filtrada em estado — ela pode ser
  **derivada** de `products + filterText + inStockOnly` durante a renderização. Menos estado significa
  menos bugs de sincronização.
- **Onde o estado mora**: no começo tentei colocar `filterText` dentro da `SearchBar`, mas a tabela
  também precisava desse valor. Subi o estado para o ancestral comum e passei adiante via props.
- **Fluxo unidirecional**: dados descem por props, eventos sobem por callbacks
  (`onFilterTextChange`). Isso deixou o componente filho reutilizável e previsível.
- **Props vs. estado**: props são configuradas por quem renderiza; estado é memória interna do
  componente e muda com o tempo.
- **TypeScript na prática**: criar a interface `Product` e tipar cada `...Props` fez o editor avisar
  erros antes de rodar a aplicação. Importar com `import type` foi necessário por causa da opção
  `verbatimModuleSyntax`.
- **Tailwind**: estilizar por utilitários foi mais rápido do que escrever CSS separado, mas exige
  cuidado para não repetir strings enormes de classes.
- **Vite**: o `npm run dev` com HMR recarrega o componente em milissegundos, o que acelerou muito os
  testes de filtro.

### 3. Dificuldades e como resolvi (4–6 linhas)
Exemplos de obstáculos reais desse tipo de projeto:
- Entender por que o `checkbox` e o `input` precisam de `value`/`checked` controlados.
- A chave (`key`) das linhas: usei `product.name` e `category` para o React identificar cada item.
- Erros de build de tipos (`TS6196`, variáveis não usadas) — resolvidos rodando `npm run build` com
  frequência em vez de deixar para o final.
- Configuração do deploy (root directory, build command, output `dist`).

### 4. O que faria diferente / próximos passos (3–5 linhas)
- Extrair a lógica de filtro para um hook (`useProductFilters`) reutilizável.
- Implementar o “ir além”: API REST (Node/Express) + Docker + deploy na Render, trocando o mock por
  `fetch`, com estados de carregamento e erro.
- Adicionar testes com Vitest + Testing Library para o filtro.
- Acessibilidade: revisar contraste e navegação por teclado.

### 5. Conclusão (2–3 linhas)
Uma frase sobre o que mudou na sua forma de pensar a construção de interfaces: começar pelos dados e
pela hierarquia, e só depois decidir onde cada estado precisa viver.

---

## Dicas para a versão manuscrita

- Escreva em **primeira pessoa** (“implementei”, “percebi”, “errei ao…”).
- Evite copiar trechos da documentação; descreva o que **você** fez.
- Se der, inclua um desenho pequeno da árvore de componentes e um diagrama de setas
  (estado descendo, eventos subindo) — ocupa pouco espaço e mostra domínio do conceito.
- Confira no final: nome do aluno, disciplina, data e link do deploy/GitHub.
