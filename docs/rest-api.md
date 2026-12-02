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

### Request
- Método: `GET`
- Path params: nenhum
- Query params: nenhum
- Body: nenhum
- Resposta: `Content-Type: application/json; charset=utf-8`

### Contrato de resposta (200)

```ts
interface Interval {
  producer: string;
  interval: number;      // sempre >= 1 (anos entre vitórias consecutivas distintas)
  previousWin: number;   // ano
  followingWin: number;  // ano
}

interface IntervalsResult {
  min: Interval[];
  max: Interval[];
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `min` | `Interval[]` | Todos os intervalos empatados no menor valor |
| `max` | `Interval[]` | Todos os intervalos empatados no maior valor |
| `producer` | `string` | Nome do produtor |
| `interval` | `number` | `followingWin - previousWin`; sempre `>= 1` |
| `previousWin` | `number` | Ano da vitória anterior do par consecutivo |
| `followingWin` | `number` | Ano da vitória seguinte do par consecutivo |

### Regras de negócio
- Apenas vencedores (`winner = 1`) entram no cálculo.
- Produtor com **1 vitória** é omitido (não gera item).
- Produtor com **3+ vitórias** pode gerar **mais de um** item (um por par de anos consecutivos distintos).
- Anos duplicados do mesmo produtor colapsam; intervalo `0` não ocorre.
- **Empate:** devolve **todos** os itens com o mesmo `interval` extremo em `min` e/ou `max`.
- **Ordem** dos arrays `min`/`max` **não é contrato**.
- Sem intervalos elegíveis (dataset vazio, só vitórias únicas, etc.) → `{ "min": [], "max": [] }` com status **200**.

### Exemplo 200 — dataset real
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

### Exemplo 200 — empate em min e max
```json
{
  "min": [
    {
      "producer": "Alice",
      "interval": 1,
      "previousWin": 1990,
      "followingWin": 1991
    },
    {
      "producer": "Bob",
      "interval": 1,
      "previousWin": 1995,
      "followingWin": 1996
    }
  ],
  "max": [
    {
      "producer": "Carol",
      "interval": 30,
      "previousWin": 1980,
      "followingWin": 2010
    },
    {
      "producer": "Dave",
      "interval": 30,
      "previousWin": 1985,
      "followingWin": 2015
    }
  ]
}
```

### Exemplo 200 — resultado vazio
```json
{
  "min": [],
  "max": []
}
```

### Resposta (500)
Falha ao consultar o banco ou calcular os intervalos (ex.: schema ausente).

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

## Códigos de status

| Código | Quando |
|--------|--------|
| `200` | Cálculo concluído com sucesso (incluindo `min`/`max` vazios) |
| `404` | Rota ou método não registrados |
| `500` | Erro interno ao calcular intervalos |

## Convenções REST
- Verbos HTTP corretos (GET para leitura)
- URIs de recursos (não ações)
- Status codes: 200 (ok), 404 (não encontrado), 500 (erro interno)
- Content-Type: application/json; charset=utf-8
- Sem HATEOAS (nível 2, não 3)
