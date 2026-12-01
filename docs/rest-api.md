# API RESTful (Nível 2 Richardson)

## Middlewares
- `cors()` — permite acesso cross-origin
- `express.json()` — parse de JSON no body
- catch-all 404 — rotas não registradas respondem `{ error: 'Not found' }`

## Endpoint principal

```
GET /producers/awards-interval
```

Consulta os filmes vencedores (`winner = 1`) no SQLite in-memory, calcula os intervalos mínimo e máximo entre prêmios consecutivos por produtor e retorna o resultado.

### Resposta (200)
```json
{
  "min": [
    {
      "producer": "Joel Silver",
      "interval": 1,
      "previousWin": 1990,
      "followingWin": 1991
    }
  ],
  "max": [
    {
      "producer": "Matthew Vaughn",
      "interval": 13,
      "previousWin": 2002,
      "followingWin": 2015
    }
  ]
}
```

### Resposta (500)
```json
{
  "error": "Internal server error while calculating awards intervals"
}
```

## Health check

```
GET /health
```

Verifica se a API está no ar. Não depende do banco nem do CSV.

### Resposta (200)
```json
{
  "status": "ok"
}
```

## Rotas não encontradas

Qualquer path/método não registrado cai no middleware catch-all.

### Resposta (404)
```json
{
  "error": "Not found"
}
```

## Convenções REST
- Verbos HTTP corretos (GET para leitura)
- URIs de recursos (não ações)
- Status codes: 200 (ok), 404 (não encontrado), 500 (erro interno)
- Content-Type: application/json
- Sem HATEOAS (nível 2, não 3)

## Rotas auxiliares (opcional)
- `GET /movies` — lista todos
