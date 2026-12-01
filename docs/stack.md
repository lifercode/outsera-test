# Stack Tecnológica

## Runtime & Linguagem
- Node.js 20+ LTS
- TypeScript (`strict: true`, `target: ES2022`, `module: commonjs`)
- `tsx` (execução de TypeScript em desenvolvimento sem passo prévio de compilação)

## Framework
- Express 5
- `cors` (middleware CORS)

## Banco de dados
- `better-sqlite3` (SQLite em memória)

## Parser CSV
- `csv-parser` (streaming)

## Testes
- Jest + `ts-jest` + Supertest (testes de integração)

## Lint/Format
- ESLint 10 (flat config em `eslint.config.mjs`)
- `@typescript-eslint/parser` + `@typescript-eslint/eslint-plugin` (`flat/recommended`)
- Ignores: `dist/`, `node_modules/`, `.specstory/`

## Ferramentas de Desenvolvimento / Rastreabilidade de IA
- **SpecStory** (extensão Cursor): salvamento automático do histórico de interações com IA em `.specstory/history/`.

## Justificativas

### Arquitetura e dependências
- **Express**: maturidade, documentação ampla e suporte direto ao nível 2 de maturidade Richardson.
- **better-sqlite3**: síncrono, rápido, suporte nativo a banco em memória (`:memory:`) e sem necessidade de servidor externo.
- **csv-parser**: leitura eficiente de CSV via streaming.
- **Jest + Supertest**: padrão de mercado para testes de integração HTTP em Node.js, com cobertura integrada.

### Configuração TypeScript (`tsconfig.json`)
- **`target: "ES2022"`**: compatível com recursos modernos do Node.js LTS sem polyfills desnecessários.
- **`module: "commonjs"`**: evita problemas de compatibilidade com módulos nativos como `better-sqlite3` e com o ecossistema CommonJS do Express.
- **`strict: true`**: ativa todas as verificações estritas de tipo, garantindo maior qualidade e prevenção de bugs em tempo de compilação.
- **`esModuleInterop: true`**: permite importação limpa (`import express from 'express'`) de pacotes publicados em CommonJS.
- **`outDir: "dist"` e `rootDir: "src"`**: separa o código-fonte TypeScript dos artefatos compilados para produção.

### Scripts e Ferramentas de Desenvolvimento (`package.json`)
- **`dev` (`tsx src/server.ts`)**: utiliza `tsx` para desenvolvimento rápido, executando TypeScript diretamente sem precisar compilar antes.
- **`build` (`tsc`)**: usa o compilador oficial do TypeScript para gerar os arquivos JavaScript em `dist/` prontos para produção.
- **`start` (`node dist/server.js`)**: executa o build compilado em ambiente de produção sem overhead de transpilação em runtime.
- **`test` (`jest --runInBand`) + `ts-jest`**: `ts-jest` permite rodar testes escritos em TypeScript nativamente com `testEnvironment: "node"`, e `--runInBand` garante execução sequencial previsível para testes de integração com SQLite em memória.
- **`lint` (`eslint "**/*.ts"`)**: valida padrões de código com ESLint 10 + `@typescript-eslint` via flat config (`eslint.config.mjs`), ignorando `dist/`, `node_modules/` e `.specstory/`.

### Rastreabilidade de IA (`SpecStory`)
- **Auditoria de interações**: o SpecStory registra automaticamente o histórico completo de prompts e respostas em `.specstory/history/`, complementando o resumo curado em `docs/ai-interactions.md` para consultas rápidas.
- **Controle local (`.vscode/settings.json`)**: `specstory.cloudSync.enabled: "never"` mantém o histórico exclusivamente local, sem sincronização em nuvem.
- **Contexto limpo (`.cursorindexingignore`)**: `.specstory/**` é ignorado no indexing automático do Cursor para evitar ruído nas buscas de contexto, mantendo a possibilidade de referência explícita quando necessário.
