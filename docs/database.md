# Banco de Dados

## Schema (`src/schema.ts`)
- Exporta `createMoviesSchema(database)` com apenas `database.exec(...)` do `CREATE TABLE IF NOT EXISTS movies (...)`.
- Sem `try/catch` neste módulo — reutilizável em testes com banco isolado sem instanciar o singleton de `src/db.ts`.

## Implementação (`src/db.ts`)
- Instância SQLite in-memory (`:memory:`) criada via `better-sqlite3` e exportada como `db`.
- No boot, chama `createMoviesSchema(db)` dentro de um bloco `try/catch` (estratégia *fail fast*: se a inicialização do schema falhar, lança `Error` com mensagem `Failed to initialize SQLite movies schema: ...` para impedir a aplicação de subir sem banco). O fail-fast fica exclusivo deste arquivo.
- Exporta também `closeDb()` para encerrar a conexão (`db.close()`), de forma idempotente (verifica `db.open` antes de fechar, evitando erro caso já esteja fechada), facilitando limpeza em testes.

## Schema SQL

```sql
CREATE TABLE IF NOT EXISTS movies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL,
  title TEXT NOT NULL,
  studios TEXT,
  producers TEXT,
  winner INTEGER DEFAULT 0
);
```

## Justificativas e Decisões
- **SQLite in-memory (`:memory:`)**: banco embarcado que dispensa instalação ou serviço externo, com inicialização instantânea e ideal para testes de integração rápidos e isolados.
- **`better-sqlite3` (API síncrona)**: elimina overhead assíncrono desnecessário para operações locais em memória e simplifica transações.
- **Schema alinhado ao CSV**: as colunas (`year`, `title`, `studios`, `producers`, `winner`) refletem diretamente a estrutura do arquivo `data/movielist.csv`, com `winner` armazenado como inteiro (`0`/`1`).
- **Sem ORM**: queries SQL diretas reduzem dependências e mantêm o código simples e transparente.
- **Sem migrations**: schema criado no boot via `CREATE TABLE IF NOT EXISTS`.
- **Módulo de schema separado**: evita que testes isolados importem `src/db.ts` (que instancia o singleton no load do módulo).

## Carga inicial (`src/csv-loader.ts`)
- Exporta `loadCsv(db, csvPath?)`, retornando `Promise<LoadCsvResult>` (`{ inserted, skipped, warnings }`), reutilizável no boot da aplicação e em testes com datasets alternativos.
- **Resolução do arquivo**: utiliza o argumento `csvPath`, depois `process.env.CSV_PATH`, e por padrão `path.resolve(__dirname, '..', 'data', 'movielist.csv')` (independente do diretório de execução `cwd`).
- **Parsing robusto (`csv-parser`)**:
  - Delimitador `;` e normalização de cabeçalhos (`trim().toLowerCase()`).
  - Normalização de strings com `trim()` em `title`, `studios` e `producers`.
  - Conversão de `year` para número inteiro; linhas sem `year` inteiro válido ou sem `title` são ignoradas, contabilizadas em `skipped` e registradas em `warnings: string[]` (sem `console.log`/`console.warn`).
  - `winner` convertido para `1` quando o valor (após `trim().toLowerCase()`) for `"yes"`, e `0` caso contrário (vazio, `"no"`, etc.).
- **Inserção em batch**: todas as linhas válidas são inseridas em uma única transação SQLite via `db.transaction` com prepared statement, garantindo atomicidade e performance.
- **Recarga idempotente**: no início da mesma transação, `loadCsv` executa `DELETE FROM movies` e em seguida reinsere as linhas válidas. Uma segunda chamada na mesma conexão substitui o dataset sem duplicar linhas; se a inserção falhar, o delete também é revertido (atomicidade preservada). O campo `inserted` continua refletindo a quantidade de linhas válidas do CSV carregado.

## Carga no boot (`src/server.ts`)
- No startup, `start()` chama `await loadCsv(db)` antes de `app.listen(PORT)`.
- Em caso de falha na carga do CSV, encerra com `process.exit(1)` (sem log no console).

## Queries principais
- Serviço `src/services/awards.ts` (`getAwardsIntervals`):

```sql
SELECT year, producers FROM movies WHERE winner = 1
```

- Sem `ORDER BY` — a ordem das linhas não é garantia de contrato; testes com empates normalizam por `producer` antes do `toEqual`.
- Os produtores múltiplos são tratados em memória por `parseProducers` / `calculateIntervals` (`src/intervals.ts`), sem agregação SQL.
