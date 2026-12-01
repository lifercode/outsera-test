# Arquitetura

## Visão geral
API RESTful nível 2 Richardson.

## Fluxo
CSV → parser (`loadCsv` no boot) → SQLite (memória) → service (`getAwardsIntervals`) → rota → resposta JSON

## Camadas
- `src/server.ts` — boot: carrega CSV e inicia `listen`
- `src/app.ts` — Express + middlewares (`cors`, `json`) + registro de rotas
- `src/routes/health.ts` — `GET /health`
- `src/routes/producers.ts` — `GET /producers/awards-interval`
- `src/services/awards.ts` — consulta vencedores e calcula intervalos
- `src/intervals.ts` — lógica pura de domínio
- `src/db.ts` / `src/csv-loader.ts` — persistência in-memory e carga

## Decisões
- SQLite em memória: sem instalação externa, rápido para testes
- Split de produtores: vírgula e `"and"`, com heurística de `"and"` colado (≥3 letras antes + maiúscula depois; ver ADR-005)
- Sem ORM: queries diretas para simplicidade
- Separação app/server: `app` exportado para testes com Supertest sem subir porta
