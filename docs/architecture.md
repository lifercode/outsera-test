# Arquitetura

## Visão geral
API RESTful nível 2 Richardson.

## Fluxo
CSV → parser → SQLite (memória) → rota → resposta JSON

## Decisões
- SQLite em memória: sem instalação externa, rápido para testes
- Split de produtores: vírgula e "and" (cuidado com nomes contendo "and")
- Sem ORM: queries diretas para simplicidade