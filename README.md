# AtendeIA WhatsApp Ops — Atendimento com IA Aterrada, Guardrails LGPD & Transbordo Humano

> Projeto autoral de portfólio **100% com dados sintéticos** para a operação fictícia **AtendeIA WhatsApp Ops** — focado em **atendimento no WhatsApp com IA sem alucinação, defesa contra Prompt Injection, redação de PII (LGPD), transbordo humano (HITL), auditoria de SLA e fluxos n8n sem lock-in**.

## Objetivo

Demonstrar uma arquitetura pronta para produção que responde exatamente à principal demanda freelance atual de WhatsApp + IA:

1. **Guardrails antes da IA (`src/guardrails.py`):** sanitização XSS/Formula Injection, detecção determinística de Prompt Injection e mascaramento automático de CPF, e-mail e telefone em texto livre antes de logar ou chamar um LLM.
2. **Triagem Aterrada + HITL (`src/triage_engine.py`):** responde somente com base em artigos verificados da Base de Conhecimento (`grounding_score >= 0.72`). Casos de baixa confiança, reclamação, reembolso ou pedido explícito de atendente são encaminhados automaticamente para **transbordo humano (`human_handoff`)**.
3. **Simulador Web Interativo, n8n & Painel de SLA (F2–F5):** templates exportáveis n8n + Google Sheets, simulador interativo de conversas no navegador (paridade Python ↔ JS) e métricas de resolução automática, redução de TMA e auditoria LGPD.

## Roadmap em Fases (F1–F5)

- **F1: (Em andamento)** Arquitetura em grafos (Mermaid em texto), Design System Indigo/Esmeralda, contratos `AI-01`–`AI-07`, `src/guardrails.py`, `src/triage_engine.py` (8 artigos KB), testes e CI.
- **F2: (Planejada)** Gerador sintético de 500 atendimentos (`seed=42`), resumo JSON/JS de SLA e templates endurecidos de produção (`n8n` + Google Apps Script).
- **F3: (Planejada)** Simulador interativo de WhatsApp + Painel de Auditoria/SLA Web (CSP estrita, zero `.style.`/`innerHTML`, paridade exata Python ↔ JS).
- **F4: (Planejada)** Capa de portfólio `1280×769` + `og:image` + guia técnico de prompts/handover sem lock-in.
- **F5: (Planejada)** Testes E2E (Node VM + navegador real), auditoria independente, deploy GitHub Pages e publicação nos portfólios.

## Documentação da F1

- [Arquitetura e Engenharia de Grafos](docs/F1_ARQUITETURA_E_GRAFO.md)
- [Contratos de IA, HITL, Guardrails & LGPD](docs/F1_CONTRATOS_IA_HITL_E_LGPD.md)

## Como executar lint e testes

```bash
ruff check src tests
python -m pytest -v
```

## Privacidade & Uso de Dados

- Nenhum dado pessoal real ou empresa real é utilizado neste repositório.
- O número padrão (`5561900000000`) é exclusivamente fictício.
- Segredos e credenciais ficam fora do Git via `.env` (consulte `.env.example`).

---

**Autor:** Wendell Barbosa Costa · Tecnólogo em Ciência de Dados e Inteligência Artificial (Instituto Infnet)
