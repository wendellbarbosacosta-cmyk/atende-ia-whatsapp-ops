# AtendeIA WhatsApp Ops — Atendimento com IA Aterrada, Guardrails LGPD & Transbordo Humano

> Projeto autoral de portfólio **100% com dados sintéticos** para a operação fictícia **AtendeIA WhatsApp Ops** — focado em **atendimento no WhatsApp com IA sem alucinação, defesa contra Prompt Injection, redação de PII (LGPD), transbordo humano (HITL), auditoria de SLA e fluxos n8n sem lock-in**.

## Objetivo

Demonstrar uma arquitetura pronta para produção que responde exatamente à principal demanda freelance atual de WhatsApp + IA:

1. **Guardrails antes da IA (`src/guardrails.py`):** sanitização XSS/Formula Injection, detecção determinística de Prompt Injection e mascaramento automático de CPF, e-mail e telefone em texto livre antes de logar ou chamar um LLM.
2. **Triagem Aterrada + HITL (`src/triage_engine.py`):** responde somente com base em artigos verificados da Base de Conhecimento (`grounding_score >= 0.72`). Casos de baixa confiança, reclamação, reembolso ou pedido explícito de atendente são encaminhados automaticamente para **transbordo humano (`human_handoff`)**.
3. **Simulador Web Interativo, n8n & Painel de SLA (F2–F5):** templates exportáveis n8n + Google Sheets, simulador interativo de conversas no navegador (paridade Python ↔ JS) e métricas de resolução automática, redução de TMA e auditoria LGPD.

## KPIs da Base Sintética (`seed=42`, 30 dias)

| Indicador | Valor |
|---|---|
| Total de atendimentos | **500** (`2026-12-01` a `2026-12-30`, 8 artigos KB ativos) |
| Resolução automática (`auto_reply`) | **401** (**80,2%**) |
| Transbordo humano (`human_handoff`) | **78** (**15,6%**) |
| Bloqueios de política (`blocked_policy`) | **21** (**4,2%**) |
| PII redigido (LGPD) / Telefones brutos | **30** ocorrências · **0** telefones brutos |
| TMA (sem IA → com IA) | **239,2 s → 22,8 s** (**-90,5%**) |

## Roadmap em Fases (F1–F5)

- **F1: (Concluída)** Arquitetura em grafos (Mermaid em texto), Design System Indigo/Esmeralda, contratos `AI-01`–`AI-07`, `src/guardrails.py`, `src/triage_engine.py` (8 artigos KB), testes e CI.
- **F2: (Concluída)** Gerador sintético de 500 atendimentos (`seed=42`), resumo JSON/JS de SLA (`outputs/atende_sla_resumo.json`, `site/assets/js/sla_data.js`) e templates endurecidos de produção (`integrations/n8n_whatsapp_ia_workflow.json` + `integrations/google_sheets_audit.gs` + guia sem lock-in).
- **F3: (Concluída)** Simulador interativo de WhatsApp + Painel de Auditoria/SLA Web (CSP estrita, zero `.style.`/`innerHTML`, paridade exata Python ↔ JS).
- **F4: (Concluída)** Capa de portfólio `1280×769` + `og:image` + guia técnico de prompts/handover sem lock-in.
- **F5: (Concluída)** Testes E2E (Node VM + navegador real), auditoria independente, deploy GitHub Pages e publicação nos portfólios.

## Demo ao Vivo (GitHub Pages)

- [Simulador Interativo & Painel de SLA](https://wendellbarbosacosta-cmyk.github.io/atende-ia-whatsapp-ops/)

## Documentação

- [Arquitetura e Engenharia de Grafos](docs/F1_ARQUITETURA_E_GRAFO.md)
- [Contratos de IA, HITL, Guardrails & LGPD](docs/F1_CONTRATOS_IA_HITL_E_LGPD.md)
- [Guia de Integrações (n8n & Google Sheets)](integrations/README_INTEGRACOES.md)
- [Guia Técnico de Prompts e Handover sem Lock-in](docs/F4_GUIA_PROMPTS_E_HANDOVER.md)

## Como executar gerador, capa, lint e testes

```bash
python -m src.synthetic_conversations
# Geração da capa requer extra opcional: pip install -e ".[cover]"
python -m src.generate_cover
ruff check src tests
python -m pytest -v
```

## Privacidade & Uso de Dados

- Nenhum dado pessoal real ou empresa real é utilizado neste repositório.
- O número padrão (`5561900000000`) é exclusivamente fictício.
- Segredos e credenciais ficam fora do Git via `.env` (consulte `.env.example`).

---

**Autor:** Wendell Barbosa Costa · Tecnólogo em Ciência de Dados e Inteligência Artificial (Instituto Infnet)
