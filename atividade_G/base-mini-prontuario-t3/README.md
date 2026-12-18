# Mini-Prontuário T3

Projeto-fio do **Tópico 3 — Arquiteturas em Camadas, ORM e Autenticação**
(TEC.1052 · Programação para Internet II · ADS/IFPI).

Ele chega **funcionando de ponta a ponta** no estado em que o Tópico 2
terminou — camadas Route/Controller/Service, hierarquia de erros,
validação Zod, upload de foto — e já **evoluído** com o recurso de
prescrições (MedicationRequest). O Tópico 3 o transforma três vezes:

| Trilha | O que muda | O que NÃO pode mudar |
|---|---|---|
| **ARQ** | Nasce a camada Repository (ports & adapters); as 2 violações plantadas da Regra da Dependência são corrigidas | O comportamento da API (os testes são a prova) |
| **ORM** | better-sqlite3 sai, Prisma entra — atrás da mesma interface | A interface dos repositories e o comportamento |
| **AUTH** | Identidade (argon2 + JWT), papéis e a matriz de permissões | Tudo que já passava continua passando — e os ataques passam a falhar |

## Suba em 3 comandos

```bash
npm install
npm run db:reset     # cria database/prontuario.db com dados de teste
npm run dev          # http://localhost:3000
```

A interface completa está em `http://localhost:3000` (ela é **fora do
escopo** de todas as tarefas — mas leia o código dela: é a revisão viva
do Tópico 1). Os testes manuais de API estão em `requests.http`.

## Os comandos que importam

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor com recarga automática |
| `npm run db:reset` | Recria o banco com o seed |
| `npm run check` | Tipos (`tsc --noEmit`) |
| `npm run arch` | Regras de arquitetura (dependency-cruiser) |
| `npm run test` | Testes de API (servidor real, porta efêmera) |
| `npm run gate` | **Tudo acima, na ordem. É o "Done when" de qualquer tarefa.** |

> **O gate chega com UMA luz vermelha — de propósito.**
> `npm run arch` acusa **2 violações plantadas** da Regra da
> Dependência. Encontrá-las é exercício do Encontro 1; corrigi-las é
> parte da trilha ARQ. Todas as outras checagens chegam verdes — e o
> seu trabalho é **mantê-las verdes** enquanto o vermelho vira verde.

## O mapa do território

```
mini-prontuario-t3/
├── AGENTS.md                ← regras do projeto (humanos E agentes leem)
├── CLAUDE.md                ← 2 linhas: aponta para AGENTS + INVARIANTES
├── INVARIANTES.md           ← o que nunca pode quebrar (com enforcement)
├── gate.sh                  ← o portão: tipos + arquitetura + testes + segredos
├── .dependency-cruiser.cjs  ← as regras de camada, executáveis
├── requests.http            ← testes manuais (inclui os ATAQUES da trilha AUTH)
├── database/                ← schema.sql + seed.sql (vira histórico na trilha ORM)
├── prisma/                  ← LEIA-ME da trilha ORM (o schema é tarefa sua)
├── docs/
│   ├── code_review.md       ← roteiro da revisão adversarial
│   └── adr/0000-template.md ← modelo de ADR (nível 3 da atividade)
├── src/
│   ├── app.ts               ← montagem (testável) · server.ts só liga
│   ├── routes/              ← só roteiam        ┐
│   ├── controllers/         ← só traduzem HTTP  │ A Regra da
│   ├── services/            ← decidem           │ Dependência
│   ├── repositories/        ← (trilha ARQ)      ┘ aponta p/ dentro
│   ├── errors/ · middlewares/ · validation/
│   └── database.ts          ← better-sqlite3 (aposentado na trilha ORM)
├── tests/
│   ├── api.smoke.test.ts    ← a definição executável de "sem quebrar"
│   └── auth.attacks.test.ts ← dormem até a trilha AUTH nascer
└── public/                  ← frontend pronto (fora do escopo das tarefas)
```

## As trilhas de TODOs

Cada `TODO` no código diz **o que** fazer e **por quê** — nunca o código
pronto. A ordem importa: **ARQ → ORM → AUTH**.

### Trilha ARQ — Arquitetura (camada Repository)
| TODO | Onde | Tarefa |
|---|---|---|
| ARQ-1 | `services/patients.service.ts` | Interface `PatientsRepository` + adapter SQLite; o SQL sai do service |
| ARQ-2 | `services/encounters.service.ts` | Mesmo movimento para Encounter |
| ARQ-3 | `services/medications.service.ts` | Mesmo movimento para MedicationRequest |
| ARQ-4 e ARQ-5 | *(encontre-as)* | Corrigir as **2 violações plantadas** que o `npm run arch` acusa |
| ARQ-6 | `.dependency-cruiser.cjs` | Promover a régua: criar a regra "só repositories importam o driver" (a regra nasce DEPOIS da camada, senão é só ruído) |

### Trilha ORM — Prisma atrás da interface
O passo a passo mora em **`prisma/LEIA-ME.md`** (ORM-1 a ORM-5:
init → `db pull` → `@map`/`@@map` → repositories Prisma → baseline de
migrations). A partir daí vale o invariante **OP-1**: esquema só muda
por migration.

### Trilha AUTH — identidade e permissão
| TODO | Onde | Tarefa |
|---|---|---|
| AUTH-1 | `errors/HttpError.ts` | `UnauthorizedError` (401) e `ForbiddenError` (403) |
| AUTH-2 | *(migration Prisma)* | Tabela `users` (name, email único, password_hash, role) |
| AUTH-3 | `routes/auth.routes.ts` | `register` · `login` · `me` (+ controller + service) |
| AUTH-4 | `validation/auth.schemas.ts` | Schemas de registro e login |
| AUTH-5 | `middlewares/auth.ts` | `requireAuth` — verificação do JWT |
| AUTH-6/7/8 | *(não guiados)* | A Apresentação de Condução **para antes daqui**. Você tem a matriz de permissões e os testes de ataque — descubra o que falta e onde |

**Matriz de permissões** (o contrato da parte não guiada):

| Ação | admin | profissional | recepcao | sem token |
|---|---|---|---|---|
| Ver pacientes/atendimentos | ✅ | ✅ | ✅ | 401 |
| Criar paciente / foto | ✅ | ✅ | ✅ | 401 |
| Registrar atendimento | ✅ | ✅ | ❌ 403 | 401 |
| Ver prescrições | ✅ | ✅ | ❌ 403 | 401 |
| **Prescrever** | ❌ 403 | ✅ *só no atendimento que registrou* | ❌ 403 | 401 |

> A última linha é o coração da atividade: prescrever não é questão de
> **papel**, é questão de **domínio** — nem admin prescreve, e um
> profissional não prescreve no atendimento de outro. Middleware nenhum
> resolve isso sozinho. (`tests/auth.attacks.test.ts`, ATAQUE 6.)

## Escopo fechado de bibliotecas

`express` · `better-sqlite3` · `zod` · `multer` · `prisma`/`@prisma/client`
· `argon2` · `jsonwebtoken` · `dotenv` — **e nada além disso**, para você
e para qualquer agente que trabalhe aqui (está no `AGENTS.md`).

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| `npm run test` falha em tudo | Esqueceu `npm run db:reset` antes |
| Upload responde 500 em vez de 413 | O tradutor do `LIMIT_FILE_SIZE` no errorHandler foi tocado |
| `mergeParams` — `req.params.id` undefined | Router aninhado sem `{ mergeParams: true }` |
| `arch` verde "do nada" | Alguém editou `.dependency-cruiser.cjs` — isso reprova a entrega (AGENTS.md § Do-not) |
| 401 em tudo depois da trilha AUTH | Falta `JWT_SECRET` no `.env` (copie de `.env.example`) |


---

## Entregas realizadas (Níveis 1, 2 e 3)

### Nível 1 — Trilhas ARQ + ORM
- **ARQ-1..3:** Criados os ports e adapters SQLite em `src/repositories/` (`patients.repository.ts`, `encounters.repository.ts`, `medications.repository.ts`), removendo todo o SQL e `import { db }` dos services.
- **ARQ-4 e ARQ-5:** Corrigidas as 2 violações plantadas da Regra da Dependência:
  - `src/controllers/encounters.controller.ts` deixou de importar `src/database.ts` (a existência do paciente já é garantida pelo service).
  - `src/services/medications.service.ts` deixou de importar `express` (`Request`), recebendo `encounterId: number` diretamente do controller.
- **ARQ-6:** Adicionada a regra `so-repositories-importam-o-driver` em `.dependency-cruiser.cjs`.
- **ORM-1..5:** Configurado Prisma (`prisma/schema.prisma`) via `db pull`, mapeamento `camelCase` com `@map`/`@@map`, implementados os adapters `PrismaPatientsRepository`, `PrismaEncountersRepository` e `PrismaMedicationsRepository` atrás das mesmas interfaces, e criada a baseline de migrations (`prisma/migrations/0_init`).

### Nível 2 — Trilha AUTH
- **AUTH-1 e AUTH-2:** Adicionadas `UnauthorizedError` (401) e `ForbiddenError` (403) em `src/errors/HttpError.ts`; criada a tabela `users` e a coluna `professional_id` em `encounters` via migration (`20261217021357_create_users`).
- **AUTH-3 e AUTH-4:** Implementados `POST /api/auth/register` (hash com `argon2`), `POST /api/auth/login` (JWT com `{ id, name, role }`) e `GET /api/auth/me`.
- **AUTH-5..8:** Implementados `requireAuth` (401) e `requireRole` (403) em `src/middlewares/auth.ts`, aplicada a matriz de permissões nas rotas e implementada a regra de domínio em `src/services/medications.service.ts` (apenas o profissional que registrou o atendimento pode prescrever nele).

### Nível 3 — Caminho A (Refresh Token com Rotação)
- Criada a tabela `refresh_tokens` via migration (`20261217021758_add_refresh_tokens`) armazenando apenas o hash SHA-256 do token opaco.
- Implementados `POST /api/auth/refresh` (com rotação a cada uso e detecção de reuso revogando toda a cadeia do usuário) e `POST /api/auth/logout` (revogação no servidor), cobertos por `tests/refresh.test.ts`.
- Decisão arquitetural e seus custos registrados em `docs/adr/0001-refresh-token-rotacao.md`.

### Resposta à pergunta de projeto (`TODO AUTH-4`)
> **Por que o schema de registro valida o tamanho mínimo da senha (8 caracteres, retornando 400), mas o de login não deve rejeitar senha curta com 400?**
>
> Porque no login qualquer rejeição por formato/tamanho de senha com `400` antes da verificação de credenciais vaza informação sobre a política de senhas e permite ao atacante distinguir uma senha "curta demais" de uma "senha errada" (ou até inferir comportamento distinto por conta). No login, credenciais inválidas — inclusive senha curta — devem passar pela verificação uniforme e retornar `401 Unauthorized` com mensagem genérica (`"Credenciais inválidas."`), evitando enumeração de usuários e vazamento de regras internas.

### Autoavaliação
- **(a) Decisão mais difícil e por quê:** Definir onde moraria a regra de prescrição ("apenas o profissional que registrou o atendimento pode prescrever") sem acoplar o service à camada HTTP. A solução exigiu persistir `professional_id` no `Encounter` via migration e passar apenas `request.user.id` do controller para o service, mantendo o middleware focado em papel (`requireRole`) e o service focado em domínio.
- **(b) Um achado de IA recusado e o motivo:** Na promoção da regra `so-repositories-importam-o-driver` no `.dependency-cruiser.cjs`, a primeira formulação sugerida (`^src/(?!repositories)`) bloqueava `src/database.ts` de importar `better-sqlite3`, acusando falso positivo na própria camada de conexão. A regra foi ajustada para `^src/(?!(repositories|database\\.ts$))`, e o `PrismaClient` foi isolado em `src/repositories/prisma.ts`.
- **(c) O que faria diferente começando de novo:** Já estruturaria os métodos dos repositories como assíncronos (`Promise<...>`) desde a trilha ARQ, evitando ter que converter assinaturas síncronas para `async/await` ao trocar os adapters `better-sqlite3` pelos adapters Prisma na trilha ORM.
