# Registro de Decisões (ADR)

## ADR-001: Framework
**Status:** Substituído por [ADR-007](#adr-007-express-5)
**Decisão:** Express 4
**Motivo:** Maturidade, documentação, nível 2 Richardson nativo
**Alternativas:** Fastify (mais rápido, menos familiar)

## ADR-002: Banco de dados
**Decisão:** SQLite in-memory (better-sqlite3)
**Motivo:** Embarcado, sem instalação, síncrono
**Alternativas:** H2 (requer Java), PostgreSQL (requer instalação)

## ADR-003: Parser CSV
**Decisão:** csv-parser (streaming)
**Motivo:** Memória eficiente, streaming nativo
**Alternativas:** papaparse (mais features, mais pesado)

## ADR-004: Testes
**Decisão:** Jest + Supertest
**Motivo:** Padrão de mercado, cobertura integrada
**Alternativas:** Vitest (mais rápido, menos maduro)

## ADR-005: Split de produtores
**Decisão:** Split por vírgula e `"and"` (regex), com pré-normalização de `"and"` colado
**Motivo:** CSV usa ambos separadores; dataset real inclui casos sujos como `Robbinsand Sharla`
**Heurística:**
1. Pré-normaliza `and` colado com `/([A-Za-z]{3,})[Aa][Nn][Dd](\s+)(?=[A-Z])/g` → `$1 and$2` (≥3 letras antes + maiúscula depois)
2. Split por vírgula / `, and` / ` and `
3. Colapsa espaços e deduplica case-insensitive (preserva a primeira capitalização vista)
**Proteção:** nomes curtos com `and` interno (`Brand`, `Rand`, `Sand`, `Grand`, `Stand`) não passam no limiar de 3 letras e não são partidos pela heurística de colado
**Tradeoffs:**
- `and` com espaços (`Ben and Jerry`) continua sempre separador — sem dicionário de nomes compostos
- **Residual:** nomes raros terminando em `...and` com ≥3 letras no prefixo e seguidos de maiúscula ainda podem ser divididos (ex.: `Thousand Smith` → `Thous` + `Smith`)
- Não infere vírgulas faltantes entre nomes (`Sharla Sumpter Bridgett` permanece um token)

## ADR-006: Injeção mínima de DB na app
**Decisão:** `createApp(database?)` com default no singleton `db` + `createProducersRouter(database)` com DB obrigatório; `createMoviesSchema` em `src/schema.ts` separado
**Motivo:** testes de integração com CSV alternativo precisam de SQLite `:memory:` isolado acessível via Supertest, sem mocks e sem depender de `src/db.ts` só para criar o schema; importar `src/db.ts` instancia o singleton no load, e o teste ainda o cria vazio via `createApp`
**Alternativas:** carregar o CSV alternativo no singleton (sem isolamento; polui estado entre suites); mockar o banco (proibido pelos requisitos)
**Tradeoffs:** pequena superfície de factory na app/rota; contrato HTTP e `services/awards.ts` permanecem inalterados; o default de DB fica só em `createApp`

## ADR-007: Express 5
**Decisão:** Express 5 (`express@^5.3.0`)
**Motivo:** Versão estável e default no npm; suporte oficial a Node 18+ alinhado ao runtime do projeto (Node 20+ LTS); API HTTP nível 2 Richardson sem custo de migração em projeto novo
**Breaking changes relevantes para este app:**
- Remoção de APIs legadas (`app.del`, `req.param`, assinaturas `res.json(obj, status)` / `res.send(status)`)
- Respostas usam o padrão canônico `res.status(...).json(...)` — já adotado nas rotas
**Por que não Express 4:** linha 4 em manutenção legada; projeto sem dívida de código Express 4; tipos `@types/express@^5` alinhados à dependência
**Alternativas:** Fastify (mais rápido, menos familiar); Express 4 (legado — ver ADR-001)