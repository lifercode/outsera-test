# Registro de Decisões (ADR)

## ADR-001: Framework
**Decisão:** Express 4
**Motivo:** Maturidade, documentação, nível 2 Richardson nativo
**Alternativas:** Fastify (mais rápido, menos familiar)

## ADR-002: Banco de dados
**Decisão:** SQLite in-memory (better-sqlite3)
**Motivo:** Embarcado, sem instalação, síncrono
**Alternativas:** H2 (requer Java), PostgreSQL (requer instalação)

## ADR-003: Parser CSV
**Decisão:** csv-parser (streaming)
**Motivo:** Memória eficiente, streaming nativo
**Alternativas:** papaparse (mais features, mais pesado)

## ADR-004: Testes
**Decisão:** Jest + Supertest
**Motivo:** Padrão de mercado, cobertura integrada
**Alternativas:** Vitest (mais rápido, menos maduro)

## ADR-005: Split de produtores
**Decisão:** Split por vírgula e "and" (regex)
**Motivo:** CSV usa ambos separadores
**Risco:** Nomes contendo "and" (ex.: "Ben and Jerry") — mitigar com regex cuidadosa