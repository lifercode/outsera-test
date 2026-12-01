# API RESTful (Nível 2 Richardson)

## Endpoint principal

```
GET /producers/awards-interval
```

### Resposta (200)
```json
{
  "min": [
    { "producer": "Producer 1", "interval": 1, "previousWin": 2008, "followingWin": 2009 }
  ],
  "max": [
    { "producer": "Producer 1", "interval": 99, "previousWin": 1900, "followingWin": 1999 }
  ]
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
- `GET /health` — health check