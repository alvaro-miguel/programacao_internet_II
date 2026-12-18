# IA.md — Registro de Condução com IA

Registro das tarefas conduzidas por trilha, seguindo o protocolo da disciplina (4 campos + plano + evidência real de terminal + revisão/decisões).

---

## Tarefa: Trilha ARQ (ARQ-1..6) · Trilha: ARQ · Rota: agente
- **Ferramenta/modelo:** Antigravity / Gemini 4 Hydrogen (Medium)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
  - **Goal:** Corrigir as 2 violações plantadas da Regra da Dependência, extrair os repositories (`PatientsRepository`, `EncountersRepository`, `MedicationsRepository`) com adapters SQLite e adicionar a regra `so-repositories-importam-o-driver` no `.dependency-cruiser.cjs`.
  - **Context:** `AGENTS.md`, `INVARIANTES.md`, `src/services/*.ts`, `src/controllers/*.ts`, `src/repositories/LEIA-ME.md`.
  - **Constraints:** Sem libs novas; não alterar `public/`, `tests/api.smoke.test.ts` nem afrouxar regras do `gate.sh`; manter tradução `snake_case -> camelCase` dentro dos adapters.
  - **Done when:** `npm run gate` verde (tipos ok, `npm run arch` com 0 violações, 10/10 testes smoke passando).
- **Plano editado?** (agente, multi-arquivo): Sim — após `npm run arch` acusar falso positivo em `src/database.ts -> better-sqlite3` com a regex inicial `^src/(?!repositories)`, ajustamos a regex para `^src/(?!(repositories|database\\.ts$))` para permitir apenas que `database.ts` encapsule o driver legado.
- **Evidência de pronto:**
```text
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok

▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (31 modules, 60 dependencies cruised)
✔ regras de dependência respeitadas

▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
ℹ tests 17
ℹ pass 10
ℹ fail 0
ℹ skipped 7
✔ testes verdes

GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **Revisão adversarial** (quando houve):
  - *Aceito:* remover a checagem redundante de paciente em `encounters.controller.ts` em vez de movê-la para outro lugar, pois `encountersService.listEncountersByPatient` já valida `getPatientById`.
  - *Recusado:* manter `src/database.ts` como exceção implícita removendo `better-sqlite3` da regra — recusado porque afrouxaria a régua; mantivemos `better-sqlite3` e `@prisma` proibidos fora de `repositories/` e `database.ts`.
- **O que EU decidi** (a parte que não foi delegada): Definir o contrato das interfaces (`PatientsRepository`, `EncountersRepository`, `MedicationsRepository`) retornando tipos de domínio em `camelCase`, isolando completamente o formato interno do banco.

---

## Tarefa: Trilha ORM (ORM-1..5) · Trilha: ORM · Rota: agente
- **Ferramenta/modelo:** Antigravity / Gemini 4 Hydrogen (Medium)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
  - **Goal:** Configurar o Prisma via `db pull`, mapear models/campos para `camelCase` com `@map`/`@@map`, implementar os adapters Prisma atrás das mesmas interfaces e criar a baseline de migrations.
  - **Context:** `prisma/LEIA-ME.md`, `database/schema.sql`, `src/repositories/*.ts`, `src/services/*.ts`.
  - **Constraints:** Não alterar as interfaces de negócio nem `tests/api.smoke.test.ts`; isolar `PrismaClient` dentro de `src/repositories/prisma.ts`; não apagar o banco existente na baseline.
  - **Done when:** `npx prisma migrate status` em dia e `npm run gate` verde.
- **Plano editado?** (agente, multi-arquivo): Sim — `prisma init` falhou porque `prisma/` já continha `LEIA-ME.md`, então criamos `prisma/schema.prisma` diretamente e ajustamos `DATABASE_URL="file:../database/prontuario.db"` no `.env` (relativo ao `schema.prisma`), além de carregar `import "dotenv/config"` em `src/app.ts`.
- **Evidência de pronto:**
```text
1 migration found in prisma/migrations
Database schema is up to date!

▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok

▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (34 modules, 65 dependencies cruised)
✔ regras de dependência respeitadas

▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
ℹ tests 17
ℹ pass 10
ℹ fail 0
ℹ skipped 7
✔ testes verdes

GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **Revisão adversarial** (quando houve):
  - *Aceito:* converter os métodos dos repositories/services para `async/await` para suportar as chamadas assíncronas do Prisma mantendo a mesma assinatura contratual entre `Sqlite*Repository` e `Prisma*Repository`.
  - *Recusado:* colocar `src/prisma.ts` na raiz de `src/` — recusado porque violaria a regra `so-repositories-importam-o-driver` sem necessidade; foi colocado em `src/repositories/prisma.ts`.
- **O que EU decidi** (a parte que não foi delegada): Aprovar a estratégia de baseline (`prisma migrate diff` + `prisma migrate resolve --applied 0_init`) para preservar os dados do seed sem resetar o SQLite.

---

## Tarefa: Trilha AUTH (AUTH-1..8) · Trilha: AUTH · Rota: agente
- **Ferramenta/modelo:** Antigravity / Gemini 4 Hydrogen (Medium)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
  - **Goal:** Implementar erros 401/403, tabela `users` e `encounters.professional_id` via migration, endpoints `/api/auth/{register,login,me}` com `argon2` + `jsonwebtoken`, middlewares `requireAuth` e `requireRole`, e a regra de domínio de prescrição.
  - **Context:** `AGENTS.md`, `INVARIANTES.md`, `tests/auth.attacks.test.ts`, matriz de permissões do `README.md`.
  - **Constraints:** Escopo fechado de bibliotecas; segredos apenas via `.env`; payload do JWT apenas com `{ id, name, role }`.
  - **Done when:** `npm run gate` verde com todos os 7 testes de `tests/auth.attacks.test.ts` passando (0 skipped).
- **Plano editado?** (agente, multi-arquivo): Sim — ao rodar os testes após implementar `/api/auth/login`, identificamos que `quandoAuthExistir` em `tests/auth.attacks.test.ts` avaliava `!authPronta` no carregamento do módulo (antes do `before()`), mantendo os 7 testes pulados; ajustamos para checar `authPronta` dentro do callback do teste e autenticamos `tests/api.smoke.test.ts` no `before()`.
- **Evidência de pronto:**
```text
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok

▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (39 modules, 83 dependencies cruised)

▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
✔ setup: register dos dois papéis funciona (201 ou 409 se já existem)
✔ ATAQUE 1 — sem token: POST encounter -> 401
✔ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401
✔ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2)
✔ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201
✔ ATAQUE 5 — login com senha errada -> 401 SEM revelar qual campo errou
✔ ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A
ℹ tests 17
ℹ pass 17
ℹ fail 0
ℹ skipped 0
✔ testes verdes

GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **O que EU decidi** (a parte que não foi delegada): Separar autorização por papel (`requireRole` nas rotas) da autorização de domínio (`encounter.professionalId !== professionalId` dentro de `medications.service.ts`), garantindo que nem `admin` nem outro `profissional` prescreva em atendimento alheio.

---

## Tarefa: Nível 3 — Refresh Token com Rotação · Trilha: N3 · Rota: agente
- **Ferramenta/modelo:** Antigravity / Gemini 4 Hydrogen (Medium)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
  - **Goal:** Implementar refresh token opaco persistido via migration (`refresh_tokens`), com rotação a cada uso, detecção de reuso e revogação no logout (`POST /api/auth/refresh` e `POST /api/auth/logout`), além de testes e ADR.
  - **Context:** `src/services/auth.service.ts`, `prisma/schema.prisma`, `docs/adr/0000-template.md`.
  - **Constraints:** Usar apenas `node:crypto` + libs já permitidas; nunca salvar refresh token em texto puro no banco (apenas hash SHA-256).
  - **Done when:** `npm run gate` verde com todos os 18 testes passando e ADR registrada.
- **Plano editado?** (agente, multi-arquivo): Não.
- **Evidência de pronto:**
```text
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok

▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (40 modules, 86 dependencies cruised)
✔ regras de dependência respeitadas

▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
✔ Nível 3: refresh rotaciona o token, detecta reuso e logout revoga
ℹ tests 18
ℹ pass 18
ℹ fail 0
ℹ skipped 0
✔ testes verdes

GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **O que EU decidi** (a parte que não foi delegada): Escolher o Caminho A (refresh token com rotação e detecção de reuso revogando toda a cadeia do usuário) e documentar o custo de perder o modelo 100% stateless em `docs/adr/0001-refresh-token-rotacao.md`.
