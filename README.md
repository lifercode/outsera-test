# Golden Raspberry Awards API

API RESTful em Node.js + TypeScript para leitura de indicados/vencedores da categoria Pior Filme do Golden Raspberry Awards.

## Setup

Pré-requisitos:
- Node.js 22+
- npm 10+ (npm 8 falha no install)

```bash
npm install
```

## Scripts
```bash
npm run dev    # Execução em desenvolvimento com tsx (sem compilar)
npm run build  # Compila TypeScript para dist/ com tsc
npm start      # Executa o build de produção (node dist/server.js)
npm test       # Executa testes com Jest + ts-jest (--runInBand)
npm run lint   # Analisa arquivos .ts com ESLint
```

## Endpoints
```bash
# sobe a API (carrega o CSV no boot; PORT default 3000)
npm run dev

# health check
curl http://localhost:3000/health

# consulta intervalos mínimo/máximo entre prêmios consecutivos
curl http://localhost:3000/producers/awards-interval
```

## Desenvolvimento
O projeto utiliza a extensão **SpecStory** (Cursor) para salvar automaticamente o histórico completo de interações com IA em `.specstory/history/`:
- A sincronização em nuvem está desabilitada em `.vscode/settings.json` (`specstory.cloudSync.enabled: "never"`).
- A pasta `.specstory/**` é ignorada no indexing automático do Cursor via `.cursorindexingignore` para evitar ruído no contexto.
- O arquivo `docs/ai-interactions.md` continua sendo mantido como resumo estruturado para consultas rápidas.

## Estrutura
- `.cursor/rules/` — regras de contexto para IA
- `.agents/` — fluxo de desenvolvimento com agentes
- `.specstory/` — histórico automático de interações com IA (SpecStory)
- `docs/` — arquitetura, justificativas de stack (`docs/stack.md`) e registro de interações com IA
- `src/` — código-fonte TypeScript
- `tests/` — testes de integração
- `data/` — CSV de entrada (`data/movielist.csv`)
