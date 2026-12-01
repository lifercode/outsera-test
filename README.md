# Golden Raspberry Awards API

API RESTful em Node.js + TypeScript para leitura de indicados/vencedores da categoria Pior Filme do Golden Raspberry Awards.

## Setup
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

## Estrutura
- `.cursor/rules/` — regras de contexto para IA
- `.agents/` — fluxo de desenvolvimento com agentes
- `docs/` — arquitetura, justificativas de stack (`docs/stack.md`) e registro de interações com IA
- `src/` — código-fonte TypeScript
- `tests/` — testes de integração
- `data/` — CSV de entrada (`data/movielist.csv`)
