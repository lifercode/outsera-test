# Arquitetura

## Visão geral
API RESTful nível 2 Richardson.

## Fluxo
CSV → parser (`loadCsv` no boot) → SQLite (memória) → service (`getAwardsIntervals`) → rota → resposta JSON

## Camadas
- `src/server.ts` — boot: carrega CSV e inicia `listen`
- `src/app.ts` — `createApp(database?)` monta Express + middlewares + rotas; `export const app = createApp()` para boot e testes do dataset real
- `src/routes/health.ts` — `GET /health`
- `src/routes/producers.ts` — `createProducersRouter(database)` (DB obrigatório) para `GET /producers/awards-interval` (injeta o DB na chamada a `getAwardsIntervals`)
- `src/services/awards.ts` — consulta vencedores e calcula intervalos
- `src/intervals.ts` — lógica pura de domínio
- `src/schema.ts` — `createMoviesSchema(database)` (apenas `exec` do DDL)
- `src/db.ts` / `src/csv-loader.ts` — singleton in-memory (fail-fast no schema) e carga CSV

## Decisões
- SQLite em memória: sem instalação externa, rápido para testes
- Split de produtores: vírgula e `"and"`, com heurística de `"and"` colado (≥3 letras antes + maiúscula depois; ver ADR-005)
- Sem ORM: queries diretas para simplicidade
- Separação app/server: `app` exportado para testes com Supertest sem subir porta
- Injeção mínima de DB (`createApp` / `createProducersRouter`): permite testes de integração com SQLite isolado e CSV alternativo via Supertest, sem mocks (ver ADR-006)
