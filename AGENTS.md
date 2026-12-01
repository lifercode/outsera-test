# Instruções para Agentes de IA

## Contexto do projeto
Teste técnico Outsera — API RESTful Golden Raspberry Awards.

## Regras para agentes
1. Não inventar dados — usar sempre o CSV fornecido
2. Lógica deve ser genérica (outros datasets serão usados na avaliação)
3. Commits incrementais com mensagens semânticas
4. Testes de integração obrigatórios
5. README deve ter instruções de execução e testes
6. Registrar interações com IA em docs/ai-interactions.md
7. Toda mudança deve ser acompanhada de atualização ou criação de documentação

## Skills disponíveis
- csv-parser: leitura e carga de CSV
- interval-calculator: cálculo de intervalos por produtor
- integration-test: testes com supertest

## Arquivos de referência
- docs/architecture.md — visão geral
- docs/decisions.md — decisões arquiteturais (ADR)
- docs/rest-api.md — contrato da API
- docs/database.md — schema e carga
- docs/stack.md — tecnologias
- docs/testing-strategy.md — estratégia de testes
- docs/instructions.md — comandos e fluxo
- docs/git-workflow.md — padrão de commit e fluxo de git