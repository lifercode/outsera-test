# Fluxo de Git e Padrão de Commit

## Padrão de commit (Conventional Commits simplificado)

```
<tipo>(<escopo>): <descrição curta>
```

### Tipos
- `feat` — nova funcionalidade
- `fix` — correção de bug
- `test` — adição/alteração de testes
- `docs` — documentação
- `refactor` — refatoração sem mudança de comportamento
- `chore` — configuração, dependências, build

### Exemplos
```
feat(api): add awards interval endpoint
fix(csv): handle producers with "and" in name
test(integration): add csv load validation
docs(readme): add run instructions
refactor(service): extract interval calculator
chore(deps): add better-sqlite3
```

## Fluxo de trabalho

1. `main` — sempre estável e deployável
2. Branch por feature: `feat/<nome-curto>` (ex.: `feat/csv-loader`)
3. Commits pequenos e atômicos (uma mudança por commit)
4. PR para `main` com descrição e checklist
5. Merge via squash ou merge commit

## Checklist de PR
- [ ] Testes passando (`npm test`)
- [ ] Lint ok (`npm run lint`)
- [ ] Documentação atualizada
- [ ] Registro de IA atualizado (`docs/ai-interactions.md`)
- [ ] Sem código morto ou console.log

## Tags de versão
- `v0.1.0` — MVP (endpoint + testes)
- `v1.0.0` — entrega final (README + docs completos)