# Estratégia de Testes

## Tipo
Somente testes de integração (sem mocks de DB).

## Escopo
1. Carga do CSV → verificar contagem de registros
2. Endpoint principal → validar resposta exata contra CSV fornecido
3. Casos de borda:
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