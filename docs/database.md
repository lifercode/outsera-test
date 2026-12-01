# Banco de Dados

## Implementação (`src/db.ts`)
- Instância SQLite in-memory (`:memory:`) criada via `better-sqlite3` e exportada como `db`.
- A tabela `movies` é criada automaticamente no boot com `CREATE TABLE IF NOT EXISTS` dentro de um bloco `try/catch` (estratégia *fail fast*: se a inicialização do schema falhar, lança `Error` com mensagem clara para impedir a aplicação de subir sem banco).
- Exporta também `closeDb()` para encerrar a conexão (`db.close()`), facilitando limpeza em testes.

## Schema

```sql
CREATE TABLE IF NOT EXISTS movies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL,
  title TEXT NOT NULL,
  studios TEXT,
  producers TEXT,
  winner INTEGER DEFAULT 0
);
```

## Justificativas e Decisões
- **SQLite in-memory (`:memory:`)**: banco embarcado que dispensa instalação ou serviço externo, com inicialização instantânea e ideal para testes de integração rápidos e isolados.
- **`better-sqlite3` (API síncrona)**: elimina overhead assíncrono desnecessário para operações locais em memória e simplifica transações.
- **Schema alinhado ao CSV**: as colunas (`year`, `title`, `studios`, `producers`, `winner`) refletem diretamente a estrutura do arquivo `data/movielist.csv`, com `winner` armazenado como inteiro (`0`/`1`).
- **Sem ORM**: queries SQL diretas reduzem dependências e mantêm o código simples e transparente.
- **Sem migrations**: schema criado no boot via `CREATE TABLE IF NOT EXISTS`.

## Carga inicial (próxima etapa)
- Ao subir a app, ler `data/movielist.csv`
- Parsear e inserir em batch (transação única)
- `winner = 1` se coluna `"winner" = "yes"`

## Queries principais (próximas etapas)
- Buscar todos os vencedores ordenados por ano
- Agrupar por produtor (split de múltiplos)
