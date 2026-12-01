# Estratégia de Testes

## Tipo
- Testes de integração (sem mocks de DB) para domínio via serviço, carga do CSV e endpoints HTTP
- Sem testes unitários que importam funções puras de `src/intervals.ts` diretamente

## Escopo
1. Domínio de intervalos via serviço (`tests/intervals.integration.test.ts`):
   - SQLite `:memory:` isolado → `createMoviesSchema` → inserts → `getAwardsIntervals(db)`
   - Intervalo: dataset vazio; produtor com 1 vitória; mesmo ano apenas (`2005`×2 → `{ min: [], max: [] }`); anos duplicados (`2005`×2 + `2010` → intervalo 5, sem 0); empates em `min`/`max`
   - Parse observado no payload: `"and"` colado (`Brian Robbinsand…`); `"and"` interno com espaços irregulares (`Paul W. S. Anderson   and    Alexander Salkind`); vírgula + `"and"` (`,and` / `, and`); dedupe case-insensitive (`Joel Silver` / `joel silver`); negativos Brand X/Y, Rand Paul/Someone, Sand Hill/Road; produtores vazios/`whitespace`
   - Asserts com payloads exatos; `min`/`max` ordenados por `producer` no caso de empate
2. Carga do CSV (`tests/csv-load.test.ts`):
   - Banco SQLite `:memory:` isolado via `createMoviesSchema` (`src/schema.ts`), sem usar o singleton de `src/db.ts`
   - `loadCsv(db)` com o CSV real (sem mocks); conexão fechada no `afterAll`
   - Valida `inserted === 206`, `skipped === 0`, `warnings.length === 0`, `COUNT(*) = 206` e `COUNT(*) WHERE winner = 1 = 42`
   - Recarga idempotente: chama `loadCsv(db)` duas vezes e valida que permanece com `COUNT(*) = 206` e `42` vencedores
3. Endpoint principal — dataset real (`tests/awards-interval.integration.test.ts`):
   - Integração HTTP com Supertest contra o `app` Express exportado
   - Banco real (`db`) populado via `loadCsv(db)` no `beforeAll` (sem mocks de DB)
   - Valida `GET /producers/awards-interval` com status `200`, `Content-Type` JSON e payload exato do dataset real (`Joel Silver` / `Matthew Vaughn`)
4. Endpoint principal — CSV alternativo (`tests/awards-interval-alternate.integration.test.ts`):
   - Fixture própria: `tests/fixtures/alternate-movielist.csv` (separador `;`, mesmas colunas)
   - Fluxo completo sem mocks: SQLite `:memory:` isolado → `createMoviesSchema` → `loadCsv(db, fixturePath)` → `getAwardsIntervals(db)` → Supertest em `createApp(db)`
   - Contagens: `inserted === 13`, `skipped === 0`, `warnings === []`, `COUNT(*) = 13`, vitórias `= 11`
   - Cenários: empate min (`Alice`/`Bob`, intervalo 1), empate max (`Carol`/`Dave`, intervalo 30), múltiplos produtores (`Eve and Frank`), vitória única (`Solo Producer`/`Frank` ausentes), `Ghost Producer` (`winner=no`) como guarda do filtro `WHERE winner = 1`
   - Asserts com `toEqual` após ordenar `min`/`max` por `producer` (o `SELECT` de `getAwardsIntervals` não tem `ORDER BY`; `services/awards.ts` permanece fora de escopo)
5. Health check (`tests/health.integration.test.ts`):
   - Supertest contra o `app` Express (sem CSV/DB)
   - Valida `GET /health` com status `200`, `Content-Type` JSON e body `{ status: 'ok' }`

## Ferramentas
- Jest (runner + assertions)
- Supertest (HTTP assertions)

## Cobertura mínima
- 100% das rotas
- 100% da lógica de intervalo (via serviço/integração)

## Dados de teste
- CSV real: `data/movielist.csv`
- CSV alternativo: `tests/fixtures/alternate-movielist.csv`
- Inserts sintéticos em `:memory:` para bordas de parse/intervalo (`intervals.integration.test.ts`)
- Testes devem passar com datasets alternativos (avaliação)
