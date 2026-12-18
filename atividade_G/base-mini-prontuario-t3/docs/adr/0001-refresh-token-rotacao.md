# ADR-0001: Refresh Token com Rotação e Revogação no Logout

- **Status:** aceito
- **Data:** 2026-12-16
- **Autores:** Equipe Mini-Prontuário T3

## Contexto
Com JWT stateless puro, um token roubado permanece válido até expirar e o logout no cliente apenas descarta o token localmente — o servidor não consegue revogá-lo antes do `exp`. Reduzir o TTL do access token para 15 minutos mitiga a janela de exposição, mas degradaria a experiência do usuário se exigisse novo login a cada 15 minutos.

## Decisão
Usaremos **access token JWT curto (15 min) combinado com refresh token opaco persistido em banco (`refresh_tokens`, via hash SHA-256) com rotação a cada uso, detecção de reuso e revogação no logout** (`POST /api/auth/refresh` e `POST /api/auth/logout`).

## Alternativas consideradas
- **JWT stateless com TTL longo (ex.: 7 dias):** simples e sem estado no banco, mas impossibilita logout real e revogação imediata em caso de comprometimento.
- **Lista negra (blacklist) de access tokens:** exigiria consulta ao banco/cache em toda requisição autenticada, anulando o benefício stateless do access token curto.

## Consequências
- **O que fica melhor:** logout revoga a sessão no servidor; o reuso de um refresh token já rotacionado dispara a revogação de toda a cadeia do usuário (`revokeAllByUserId`), contendo vazamentos; o banco nunca guarda o refresh token em texto puro (apenas o hash SHA-256).
- **O que fica pior (o custo):** a arquitetura deixa de ser 100% stateless — `login`, `refresh` e `logout` passam a fazer escrita/leitura na tabela `refresh_tokens`, exigindo migration e manutenção de tokens expirados/revogados ao longo do tempo.
- **O que passa a ser proibido:** reutilizar um refresh token já rotacionado (retorna `401` e revoga a sessão) ou emitir sessões de longa duração apenas com JWT sem rotação.
