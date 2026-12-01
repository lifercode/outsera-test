# Estratégia de Testes

## Tipo
- Testes unitários para a lógica pura de domínio (`src/intervals.ts`)
- Testes de integração (sem mocks de DB) para carga do CSV e endpoints HTTP

## Escopo
1. Lógica de intervalos (`tests/intervals.test.ts`):
   - `parseProducers`: separação por vírgula e `"and"`, remoção de espaços extras, deduplicação case-insensitive e preservação de nomes contendo `"and"`
   - `calculateIntervals`: dataset real (42 vencedores), empates em `min`/`max`, produtor com 1 vitória (ignorado) e dataset vazio
2. Carga do CSV → verificar contagem de registros
3. Endpoint principal → validar resposta exata contra CSV fornecido
4. Casos de borda:
   - Produtor com 1 único prêmio (não aparece)
   - Empate em min/max (múltiplos produtores)
   - Dataset vazio
   - Múltiplos produtores por filme

## Ferramentas
- Jest (runner + assertions)
- Supertest (HTTP assertions)

## Cobertura mínima
- 100% das rotas
- 100% da lógica de intervalo

## Dados de teste
- Usar o CSV fornecido como fixture
- Testes devem passar com datasets alternativos (avaliação)