# Instruções de Desenvolvimento

## Pré-requisitos
- Node.js 20+
- npm 10+

## Comandos
```bash
npm install          # instalar dependências
npm run dev          # rodar em desenvolvimento
npm test             # rodar testes
npm run lint         # lint
```

## Fluxo de commit
1. Implementar feature
2. Rodar testes (npm test)
3. Commit semântico (feat:, fix:, test:, docs:)
4. Push

## Variáveis de ambiente
- `PORT` — porta do servidor (default: 3000)
- `CSV_PATH` — caminho do CSV (default: data/movielist.csv)