# Banco de Dados

## Schema

```sql
CREATE TABLE movies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL,
  title TEXT NOT NULL,
  studios TEXT,
  producers TEXT,
  winner INTEGER DEFAULT 0
);
```

## Carga inicial
- Ao subir a app, ler `data/movielist.csv`
- Parsear e inserir em batch (transação única)
- winner = 1 se coluna "winner" = "yes"

## Queries principais
- Buscar todos os vencedores ordenados por ano
- Agrupar por produtor (split de múltiplos)

## Decisões
- In-memory: `:memory:` ou arquivo temp deletado ao encerrar
- Sem ORM: queries diretas (simplicidade)
- Sem migrations: schema criado no boot