# Estratégia de Testes

## Tipo
- Testes unitários para a lógica pura de domínio (`src/intervals.ts`)
- Testes de integração (sem mocks de DB) para carga do CSV e endpoints HTTP

## Escopo
1. Lógica de intervalos (`tests/intervals.test.ts`):
   - `parseProducers`: separação por vírgula e `"and"`; `"and"` colado (ex.: `Robbinsand`); espaços irregulares; vírgulas combinadas com `"and"`; preservação de `"and"` interno (`Anderson`); negativos para nomes curtos (`Brand X`, `Rand Paul`, `Sand Hill`); deduplicação case-insensitive
   - `calculateIntervals`: dataset real (42 vencedores), empates em `min`/`max`, produtor com 1 vitória (ignorado) e dataset vazio
2. Carga do CSV (`tests/csv-load.test.ts`):
   - Banco SQLite `:memory:` isolado (mesmo schema de `src/db.ts`), sem usar o singleton de `src/db.ts`
   - `loadCsv(db)` com o CSV real (sem mocks); conexão fechada no `afterAll`
   - Valida `inserted === 206`, `skipped === 0`, `warnings.length === 0`, `COUNT(*) = 206` e `COUNT(*) WHERE winner = 1 = 42`
   - Recarga idempotente: chama `loadCsv(db)` duas vezes e valida que permanece com `COUNT(*) = 206` e `42` vencedores
3. Endpoint principal (`tests/awards-interval.integration.test.ts`):
   - Integração HTTP com Supertest contra o `app` Express exportado
   - Banco real (`db`) populado via `loadCsv(db)` no `beforeAll` (sem mocks de DB)
   - Valida `GET /producers/awards-interval` com status `200`, `Content-Type` JSON e payload exato do dataset real (`Joel Silver` / `Matthew Vaughn`)
4. Health check (`tests/health.integration.test.ts`):
   - Supertest contra o `app` Express (sem CSV/DB)
   - Valida `GET /health` com status `200`, `Content-Type` JSON e body `{ status: 'ok' }`
5. Casos de borda cobertos na lógica pura:
   - Produtor com 1 único prêmio (não aparece)
   - Empate em min/max (múltiplos produtores)
   - Dataset vazio
   - Múltiplos produtores por filme

## Ferramentas
- Jest (runner + assertions)
- Supertest (HTTP assertions)

## Cobertura mínima
- 100% das rotas
- 100% da lógica de intervalo

## Dados de teste
- Usar o CSV fornecido como fixture
- Testes devem passar com datasets alternativos (avaliação)