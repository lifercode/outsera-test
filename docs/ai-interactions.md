# Registro de Interações com IA

## Ferramentas utilizadas
- Cursor AI (Claude Sonnet 4.5)
- SpecStory (extensão Cursor — histórico automático completo em `.specstory/history/`)

## Interações

### 01/12/2026 — Fase 0 (Estrutura e documentação)
**Prompt:**
> Crie um projeto Node.js vazio chamado outsera-test para um teste técnico de API RESTful (Golden Raspberry Awards). Antes de codar, monte a estrutura de documentação e configuração de IA profissional, cobrindo: rules (.cursor/rules/), skills (.agents/), docs (stack, database, rest-api, testing-strategy, decisions, architecture, instructions, ai-interactions, git-workflow), AGENTS.md, README.md. Pastas vazias: src/, tests/, data/. Não escreva código de aplicação ainda — apenas estrutura e documentação.

Inclua também uma regra de documentação: crie .cursor/rules/documentation.mdc (alwaysApply: true) com o checklist: "A cada ajuste novo implementado (feature, fix, refactor, config), deve-se atualizar ou criar documentação relevante em docs/. Atualizar docs/ai-interactions.md com prompt e ajuste manual. Se afetar arquitetura, adicionar/atualizar ADR. Se afetar API, atualizar docs/rest-api.md. Se afetar banco, atualizar docs/database.md. Se afetar testes, atualizar docs/testing-strategy.md. Manter README.md atualizado. Checklist antes de commitar: código implementado, testes passando, documentação atualizada, registro de IA atualizado, commit semântico."

Adicione no AGENTS.md a regra: "Toda mudança deve ser acompanhada de atualização ou criação de documentação."

Crie também .cursor/rules/git-workflow.mdc (alwaysApply: true) com padrão Conventional Commits simplificado (feat, fix, test, docs, refactor, chore) e fluxo de branches/PRs.

**Resposta aceita/rejeitada:** Aceita — estrutura gerada conforme solicitado.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Fase 1 (Setup TypeScript e dependências)
**Prompt:**
> Setup TypeScript: `npm init -y`, instalar produção (`express`, `better-sqlite3`, `csv-parser`) e dev (`typescript`, `tsx`, `@types/node`, `@types/express`, `@types/jest`, `jest`, `ts-jest`, `supertest`, `@types/supertest`, `eslint`, `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`), criar `tsconfig.json`, configurar scripts e Jest no `package.json`, atualizar `.gitignore`, copiar `Movielist.csv` para `data/movielist.csv` e documentar justificativas em `docs/stack.md` / `README.md`. Não escrever código de aplicação.

**Resposta aceita/rejeitada:** Aceita — setup TypeScript, dependências, configurações, CSV e documentação aplicados.
**Ajuste manual:** Fornecido caminho do arquivo `Movielist.csv` para cópia em `data/movielist.csv`.

---

### 01/12/2026 — Configuração SpecStory (Rastreabilidade de IA)
**Prompt:**
> Documentar adição da extensão SpecStory (Cursor) para salvar automaticamente o histórico de interações com IA em `.specstory/history/` (com `.specstory/`, `.cursorindexingignore` e `.vscode/settings.json` com `cloudSync` desabilitado). Atualizar `docs/stack.md`, `docs/ai-interactions.md` e `README.md`, mantendo `docs/ai-interactions.md` atualizado para consultas rápidas. Não escrever código de aplicação.

**Resposta aceita/rejeitada:** Aceita — documentação atualizada em `docs/stack.md`, `docs/ai-interactions.md` e `README.md`.
**Ajuste manual:** Instalação da extensão SpecStory e geração dos arquivos `.specstory/`, `.cursorindexingignore` e `.vscode/settings.json` (`specstory.cloudSync.enabled: "never"`).

---

### 01/12/2026 — Fase 2 (Setup do banco de dados SQLite in-memory)
**Prompt:**
> Setup do banco de dados: criar `src/db.ts` com instância SQLite in-memory (`:memory:`) usando `better-sqlite3`, schema `movies` (`id`, `year`, `title`, `studios`, `producers`, `winner`), criar tabela no boot (`CREATE TABLE IF NOT EXISTS`) e exportar `db`. Documentar justificativa em `docs/database.md`. Sem código de carga CSV ainda.

**Resposta aceita/rejeitada:** Aceita com ajustes no plano antes da execução.
**Ajuste manual:** Solicitado envolver `db.exec(CREATE TABLE...)` em `try/catch` com `throw new Error` (fail fast, sem `console.log`), exportar `closeDb()` para testes e validar a criação da tabela `movies` via consulta a `sqlite_master` além do `npm run build`.

---

### 01/12/2026 — Fase 3 (Loader de CSV em `src/csv-loader.ts`)
**Prompt:**
> Implementa o loader de CSV em `src/csv-loader.ts`. Lê `data/movielist.csv` (ou `CSV_PATH` se setado), faz o parse com `csv-parser` e insere em batch numa transação única via `db.transaction`. `winner` vira `1` se a coluna for `"yes"` (case-insensitive, com trim). Exporta uma função `loadCsv(db)` reutilizável pra testes com outros datasets. Normaliza strings (`trim`) em `title`/`studios`/`producers`, converte `year` pra número, ignora linhas inválidas com aviso, e trata `winner` com default `0` se vazio ou `"no"`. Atualiza `docs/database.md` e valida em runtime carregando o CSV real.

**Resposta aceita/rejeitada:** Aceita com ajuste no plano antes da execução.
**Ajuste manual:** Solicitado acumular avisos de linhas inválidas em `warnings: string[]` e retornar `{ inserted, skipped, warnings }` em `loadCsv(db, csvPath?)` em vez de usar `console.warn`, mantendo o código limpo e testável com datasets arbitrários.

---

### 01/12/2026 — Fase 4 (Lógica de intervalos em `src/intervals.ts` e testes unitários)
**Prompt:**
> Implementar a lógica de intervalos em `src/intervals.ts` com função pura `calculateIntervals(winners)` e `parseProducers(producers)` (separação por vírgula e `and`, remoção de espaços extras, deduplicação case-insensitive), tratando casos de borda (nenhum vencedor, produtor único, dataset vazio) e empates em `min`/`max`. Criar testes unitários cobrindo dataset real (42 vencedores), empate de intervalo, produtor único e dataset vazio. Sem endpoint HTTP por enquanto.

**Resposta aceita/rejeitada:** Aceita — `src/intervals.ts`, `tests/intervals.test.ts` e documentação implementados e validados com Jest e TypeScript.
**Ajuste manual:** Solicitado deduplicar os anos de vitória por produtor com `new Set(years)` antes de ordenar e calcular intervalos em `calculateIntervals`, evitando intervalo `0` quando um produtor vence dois filmes no mesmo ano.

---

### 01/12/2026 — Ajuste de `closeDb()` idempotente e caminho padrão do CSV
**Prompt:**
> Ajuste o `closeDb()` em `src/db.ts` para ficar idempotente, se a conexão já estiver fechada, não lançar erro. E também ajuste o `src/csv-loader.ts` para substituir `path.resolve(process.cwd(), 'data/movielist.csv')` por `path.resolve(__dirname, '..', 'data', 'movielist.csv')` para não depender do diretório de execução. Depois é `npm test` e `npm run build` pra validar.

**Resposta aceita/rejeitada:** Aceita — `src/db.ts`, `src/csv-loader.ts` e `docs/database.md` atualizados e validados com `npm test` e `npm run build`.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Fase 5 (Express app e rota GET /producers/awards-interval)
**Prompt:**
> Configurar o app e implementar a rota: `src/services/awards.ts` (consulta `winner = 1`, chama `calculateIntervals`, retorna `{ min, max }`); `src/routes/producers.ts` com `GET /producers/awards-interval` e erro `500`; `src/app.ts` (Express, json, cors, rota exportada); `src/server.ts` (`loadCsv(db)` no boot + `listen` em `PORT`/`3000`); atualizar `docs/rest-api.md` e `docs/database.md`; testes de integração do endpoint contra o dataset real. Sem mock de DB e sem teste dedicado para o caminho `500`.

**Resposta aceita/rejeitada:** Aceita — serviço, rota, app, server, testes de integração e docs implementados.
**Ajuste manual:** Removido do plano o teste de resposta `500` com simulação de falha no banco; mantido apenas o `try/catch` na rota.

---

### 01/12/2026 — Limpeza de logs em `src/server.ts`
**Prompt:**
> No `src/server.ts` remove os `console.log` e `console.error`. O `app.listen` não precisa de callback com log. No catch, mantenha apenas o `process.exit(1)` sem log. E então `npm test` e `npm run build`.

**Resposta aceita/rejeitada:** Aceita — logs removidos; boot silencioso com `process.exit(1)` em falha.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Teste de carga CSV (`tests/csv-load.test.ts`)
**Prompt:**
> Crie o teste do `csv-load.test.ts`: banco `:memory:` isolado com tabela `movies` (mesmo schema de `src/db.ts`), chama `loadCsv(db)` e valida `inserted === 206`, `skipped === 0`, `warnings.length === 0`, `COUNT(*) = 206` e `COUNT(*) WHERE winner = 1 = 42`; fecha a conexão no `afterAll`; sem mocks (banco real, CSV real). Depois validar com `npm test` e `npm run build`.

**Resposta aceita/rejeitada:** Aceita — `tests/csv-load.test.ts` e documentação de testes atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Health check (`GET /health`)
**Prompt:**
> Adicione GET /health em src/routes/producers.ts (ou rota separada) retornando 200 com { status: 'ok' }. Sem dependências novas. Rode npm test e npm run build.

**Resposta aceita/rejeitada:** Aceita — rota dedicada em `src/routes/health.ts`, teste de integração e docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Middleware catch-all 404
**Prompt:**
> No src/app.ts, depois de registrar as rotas, adicione um middleware catch-all que responda 404 com { error: 'Not found' } para rotas não registradas. Depois npm test e npm run build pra validar.

**Resposta aceita/rejeitada:** Aceita — catch-all em `src/app.ts` e docs da API atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Fix ESLint 10 (flat config)
**Prompt:**
> O npm run lint está quebrado! ESLint 10 exige flat config e não existe eslint.config.* no repo. Crie eslint.config.mjs usando typescript-eslint (parser + plugin já instalados), ignorando dist/, node_modules/ e os .specstory/. Garanta que npm run lint rode limpo nos arquivos .ts sem alterar as regras de negócio. Ajuste os scripts se precisar. Depois rode npm run lint, npm test e npm run build.

**Resposta aceita/rejeitada:** Aceita — `eslint.config.mjs` com `flat/recommended` + ignores; lint limpo sem mudanças de negócio; docs atualizados.
**Ajuste manual:** Removida redefinição redundante de parser/`files` após o spread de `flat/recommended` (preset já configura isso).

---

### 01/12/2026 — Idempotência de `loadCsv`
**Prompt:**
> O loadCsv duplica os dados se rodar duas vezes na mesma conexão. Vamos torna-lo idempotente. Limpe a tabela movies no início da mesma transação antes de inserir, preservando a atomicidade. Documente a semântica de recarga em docs/database.md e adicione um teste de integração que carrega o CSV duas vezes e valida que continua com 206 linhas e 42 vencedores. Sem mocks. Depois é npm test, npm run build e npm run lint.
>
> Em tests/awards-interval.integration.test.ts, remova db.exec('DELETE FROM movies') do beforeAll e deixe apenas await loadCsv(db).

**Resposta aceita/rejeitada:** Aceita — `DELETE FROM movies` na mesma transação de insert; teste de recarga; cleanup do beforeAll de awards-interval; docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Robustez de `parseProducers` (and colado)
**Prompt:**
> Vamos otimizar o parseProducers em src/intervals.ts contra dados sujos. O CSV real tem o caso colado "Brian Robbinsand Sharla Sumpter Bridgett". Trate o "and" colado ao nome anterior, mas sem quebrar nomes legítimos que contêm "and" (ex: Anderson, Brand). Normalize espaços múltiplos e capitalização para deduplicar. Documente a heurística e o tradeoff. Adicione testes (and colado, espaços irregulares, vírgulas+and, and interno, duplicados por capitalização).
>
> Refinamento: usar `([A-Za-z]{3,})[Aa][Nn][Dd](\s+)(?=[A-Z])` (≥3 letras antes). Testes negativos para Brand X and Y, Rand Paul and Someone, Sand Hill and Road. Documentar tradeoff residual (ex.: Thousand Smith).

**Resposta aceita/rejeitada:** Aceita — pré-normalização com limiar `{3,}`, testes positivos/negativos, ADR-005 e docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Teste de integração com CSV alternativo
**Prompt:**
> Adicionar teste de integração com CSV diferente do original: fixture própria (`tests/fixtures/alternate-movielist.csv`, separador `;`, mesmas colunas), fluxo completo com SQLite isolado → `loadCsv` → lógica de negócio → Supertest, sem mocks de banco. Cenários: empate min/max, múltiplos produtores no mesmo filme, produtor com uma única vitória. Extrair `createMoviesSchema` para `src/schema.ts` (só `exec`); fail-fast exclusivo em `src/db.ts`. DI mínima via `createApp`/`createProducersRouter`. Payload e contagens fixos; ordenar `actual`/`expected` por `producer` antes do `toEqual` (SELECT sem ORDER BY). `services/awards.ts`, `intervals.ts`, contrato HTTP e teste do dataset real fora de escopo. Validar com `npm test`, `npm run build` e `npm run lint`.

**Resposta aceita/rejeitada:** Aceita — schema module, DI mínima, fixture, teste E2E alternativo e docs (ADR-006).
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Remoção de código morto em `producers.ts`
**Prompt:**
> Remover código morto de `src/routes/producers.ts`: apagar `export const producersRouter = createProducersRouter()`; remover o parâmetro default de `createProducersRouter` (DB obrigatório); remover o import de `db`. Manter `createApp(database = db)` e `export const app` em `src/app.ts`.

**Resposta aceita/rejeitada:** Aceita — router sem default/export morto; docs de architecture/ADR-006 atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Reorganizar `intervals.test.ts` como integração
**Prompt:**
> O requisito pede somente testes de integração. Reorganize `tests/intervals.test.ts` para exercitar o domínio passando pelo banco/serviço (integração), em vez de importar funções puras direto, mantendo a cobertura de empate, anos duplicados, produtor único e dataset vazio.
>
> Não remova a cobertura do `parseProducers`: porte via inserts + `getAwardsIntervals` (`"and"` colado, dedupe por capitalização, negativos Brand/Rand/Sand, produtores vazios). Payloads exatos sem 3+ vitórias por produtor. Anos duplicados: 2005×2 + 2010 → intervalo 5.

**Resposta aceita/rejeitada:** Aceita — `tests/intervals.integration.test.ts` via `:memory:` + schema + inserts + `getAwardsIntervals`; unitário removido; docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Etapa 5 (casos extras em intervals.integration.test.ts)
**Prompt:**
> Em tests/intervals.integration.test.ts, adicione 3 testes de integração (inserts + getAwardsIntervals), sem importar funções puras e sem mudar mais nada: (1) `"and"` interno (Anderson) com espaços irregulares; (2) vírgula combinada com `"and"` nas formas `,and` e `, and`; (3) mesmo ano apenas (`2005`×2) → `{ min: [], max: [] }`. Nos casos 1 e 2, cada produtor com exatamente 2 vitórias e um único intervalo.
>
> Atualize a documentação para refletir os 4 casos novos: mesmo ano apenas; `"and"` interno (Anderson) com espaços irregulares; vírgula + `"and"` (`,and` e `, and`). Acrescentar em `docs/testing-strategy.md` nas linhas de Intervalo e Parse; registrar Etapa 5 em `docs/ai-interactions.md`.

**Resposta aceita/rejeitada:** Aceita — testes adicionados em `tests/intervals.integration.test.ts`; docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Testes de integração para caminhos de erro
**Prompt:**
> Adicione testes de integração para caminhos de erro, sem mockar o banco: (1) `loadCsv` com arquivo inexistente rejeita com mensagem clara; (2) `loadCsv` com CSV contendo linhas inválidas incrementa skipped/warnings sem quebrar; (3) endpoint responde com formato JSON de erro quando aplicável. Validar códigos HTTP e formato.
>
> Refinamentos: arquivo `tests/csv-load-errors.integration.test.ts` com DB isolado por teste (`beforeEach`/`afterEach`); fixture fixa `invalid-lines-movielist.csv`; inexistente com `rejects.toThrow(\`Failed to load CSV from "${missingPath}": ENOENT\`)` e `COUNT(*)` antes === depois; HTTP em `tests/api-errors.integration.test.ts` com `createApp(new Database(':memory:'))` sem schema para 404 e 500; `Content-Type` via `toMatch(/application\/json/)`; aceite com `npm test`, `npm run build` e `npm run lint`.

**Resposta aceita/rejeitada:** Aceita — fixture, testes CSV/HTTP de erro e docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Assert de linha intacta no CSV inexistente
**Prompt:**
> Em `tests/csv-load-errors.integration.test.ts`, no teste de arquivo inexistente, inserir uma linha em `movies` antes do `loadCsv` rejeitado e, depois, assertar `COUNT(*) === 1` e a linha intacta (`year` 1999, `title` 'Existing Movie'). Remover `countBefore`/`countAfter` e manter o `rejects.toThrow(...ENOENT)`.

**Resposta aceita/rejeitada:** Aceita — pré-insert + asserts de integridade; docs atualizados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Contrato REST e ADR Express 5
**Prompt:**
> Atualizar `docs/rest-api.md` com o contrato explícito de `GET /producers/awards-interval` (campos, tipos, empate, exemplos 200 incluindo empate e vazio, 404, 500); regras `interval >= 1`, 1 vitória omitida, 3+ vitórias podem gerar vários itens, empate devolve todos, ordem não é contrato; remover `GET /movies`. Em `docs/decisions.md`, manter ADR-001 marcado como substituído e criar ADR-007 Express 5. Em `docs/stack.md`, Framework "Express 5".

**Resposta aceita/rejeitada:** Aceita — contrato REST, ADR-007 e stack alinhados.
**Ajuste manual:** Nenhum.

---

### 01/12/2026 — Node 22+ e pendências de documentação
**Prompt:**
> Corrigir versão de Node e pendências de doc: (1) `package.json` com `"engines": { "node": ">=22" }` (better-sqlite3@13.2.0; Node 20 segfault); (2) `docs/instructions.md` e `docs/stack.md` com Node.js 22+; README Setup com Node.js 22+ e npm 10+; (3) `docs/rest-api.md` Content-Type `application/json; charset=utf-8` nas duas menções; (4) newline no fim de `docs/decisions.md`.

**Resposta aceita/rejeitada:** Aceita — engines Node >=22, docs Node 22+/npm 10+, Content-Type com charset, newline e ADR-007 alinhado a Node 22+.
**Ajuste manual:** Nenhum.

