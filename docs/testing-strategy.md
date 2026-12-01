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
6. Caminhos de erro do CSV (`tests/csv-load-errors.integration.test.ts`):
   - DB isolado por teste: `beforeEach` → `Database(':memory:')` + `createMoviesSchema`; `afterEach` → `db.close()` (não reutiliza o DB de `csv-load.test.ts`)
   - Arquivo inexistente: pré-insere linha (`year=1999`, `title='Existing Movie'`), `rejects.toThrow(\`Failed to load CSV from "${missingPath}": ENOENT\`)`, depois `COUNT(*) === 1` e linha intacta (`year`/`title`)
   - Fixture `tests/fixtures/invalid-lines-movielist.csv`: year inválido (`abc`), title vazio e 1 linha válida → `inserted === 1`, `skipped === 2`, warnings exatas, `COUNT(*) === 1`
7. Respostas HTTP de erro (`tests/api-errors.integration.test.ts`):
   - `beforeEach`: `createApp(new Database(':memory:'))` sem schema; `afterEach` fecha o DB (cada teste com DB/app próprios)
   - `GET /unknown-route` → `404`, `Content-Type` via `toMatch(/application\/json/)`, body `{ error: 'Not found' }`
   - `GET /producers/awards-interval` (tabela ausente) → `500`, mesmo check de `Content-Type`, body `{ error: 'Internal server error while calculating awards intervals' }`

## Ferramentas
- Jest (runner + assertions)
- Supertest (HTTP assertions)

## Cobertura mínima
- 100% das rotas
- 100% da lógica de intervalo (via serviço/integração)

## Dados de teste
- CSV real: `data/movielist.csv`
- CSV alternativo: `tests/fixtures/alternate-movielist.csv`
- CSV com linhas inválidas: `tests/fixtures/invalid-lines-movielist.csv`
- Inserts sintéticos em `:memory:` para bordas de parse/intervalo (`intervals.integration.test.ts`)
- Testes devem passar com datasets alternativos (avaliação)
