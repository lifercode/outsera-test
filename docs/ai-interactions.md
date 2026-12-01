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

### [Data] — [Fase]
**Prompt:** ...
**Resposta aceita/rejeitada:** ...
**Ajuste manual:** ...
