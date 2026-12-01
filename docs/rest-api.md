# API RESTful (Nível 2 Richardson)

## Middlewares
- `cors()` — permite acesso cross-origin
- `express.json()` — parse de JSON no body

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

## Convenções REST
- Verbos HTTP corretos (GET para leitura)
- URIs de recursos (não ações)
- Status codes: 200 (ok), 500 (erro interno)
- Content-Type: application/json
- Sem HATEOAS (nível 2, não 3)

## Rotas auxiliares (opcional)
- `GET /movies` — lista todos
- `GET /health` — health check
