# F1 — Arquitetura, Engenharia de Grafos & Design System

Projeto: **`atende-ia-whatsapp-ops`** (*Operação fictícia **AtendeIA WhatsApp Ops** — Atendimento WhatsApp com IA Aterrada, Guardrails LGPD/Prompt-Injection, Transbordo Humano HITL & Templates n8n*)

A arquitetura foi estruturada em **grafos textuais (Mermaid)** com direção de arestas consistente e contratos determinísticos antes da interface visual.

---

## 1. Grafo de Atendimento WhatsApp, Guardrails & HITL

```mermaid
flowchart LR
    WA["Mensagem WhatsApp (Cliente)"] --> GRD["Guardrails: XSS, Prompt Injection & Redação PII (LGPD)"]
    GRD -->|"Injection bloqueado"| BLK["blocked_policy + Registro de Auditoria"]
    GRD -->|"Texto limpo"| TRI["Motor de Triagem & Grounding (8 Artigos KB)"]
    TRI --> GATE{"Grounding >= 0.72 & Sem Gatilho HITL?"}
    GATE -->|"Sim"| AUTO["auto_reply (Resposta Aterrada + kb_id)"]
    GATE -->|"Não (Baixa confiança / Reclamação / Humano)"| HITL["human_handoff (Resumo p/ Atendente Humano)"]
    BLK --> LOG["Audit Log Anonimizado (SHA-256 + Sheets / n8n)"]
    AUTO --> LOG
    HITL --> LOG
    LOG --> DASH["Painel Web de SLA, Contenção & LGPD"]
```

---

## 2. Grafo de Módulos e Dependências de Arquivos (F1–F5)

```mermaid
flowchart TD
    GRD_PY["src/guardrails.py"] --> TRI_PY["src/triage_engine.py"]
    GRD_PY --> T1["tests/test_f1_arquitetura_e_guardrails.py"]
    TRI_PY --> T1
    ENV[".env.example"] --> T1
    DOC_ARQ["docs/F1_ARQUITETURA_E_GRAFO.md"] --> T1
    DOC_CON["docs/F1_CONTRATOS_IA_HITL_E_LGPD.md"] --> T1
    SYN_PY["src/synthetic_conversations.py"] --> RES["outputs/atende_sla_resumo.json"]
    SYN_PY --> DATA_JS["site/assets/js/sla_data.js"]
    N8N["integrations/n8n_whatsapp_ia_workflow.json"] --> T2["tests/test_f2_sintetico_e_integracoes.py"]
    GS["integrations/google_sheets_audit.gs"] --> T2
    CFG_JS["site/assets/js/config.js"] --> SIM_JS["site/assets/js/whatsapp_simulator.js"]
    DATA_JS --> DASH_JS["site/assets/js/sla_dashboard.js"]
    SIM_JS --> DASH_JS
    CSS["site/assets/css/styles.css"] --> INDEX["site/index.html"]
    CFG_JS --> INDEX
    DATA_JS --> INDEX
    SIM_JS --> INDEX
    DASH_JS --> INDEX
    COV["src/generate_cover.py"] --> CAPA["outputs/capa_atende_ia_1280x769.png"]
    CAPA --> OG["site/assets/img/og-atende-ia.png"]
    OG --> INDEX
    INDEX --> T3["tests/test_f3_simulador_e_painel.py"]
    OG --> T4["tests/test_f4_capa_og_e_handover.py"]
    INDEX --> T5["tests/test_f5_e2e_e_auditoria.py"]
```

---

## 3. Wireframe das 6 Seções do Simulador & Painel SLA (F3)

| # | Seção | Objetivo | Elementos Principais |
|---|-------|----------|----------------------|
| 1 | **Header Executivo** | Navegação e selo | Marca `AtendeIA WhatsApp Ops`, selo `100% Dados Sintéticos · Zero Lock-in`, âncoras (`Simulador`, `KPIs`, `Intenções`, `Auditoria`, `Guardrails`) |
| 2 | **Hero & Resumo Arquitetura** | Proposta em 5 s | H1 focado em IA aterrada + HITL + LGPD, 3 métricas-chave de retenção/TMA e atalho direto para testar o simulador |
| 3 | **Simulador Interativo WhatsApp (`#simulador`)** | Testar casos reais | 5 botões rápidos (`Horário/Endereço`, `Preços/Planos`, `Pedir Humano`, `Reembolso`, `Prompt Injection`), campo de mensagem livre, slider/input de limiar `0.50–0.95` e card de decisão (`auto_reply` / `human_handoff` / `blocked_policy`, `kb_id`, `grounding_score`, PII redigido) |
| 4 | **KPIs de Operação & SLA (`#kpis`)** | Impacto de negócio | 500 atendimentos (`seed=42`), taxa de resolução automática, transbordo HITL, bloqueios de segurança, TMA antes/depois e PII protegido |
| 5 | **Distribuição por Intenção & Canais (`#intencoes`)** | Diagnóstico operacional | Barras `<progress>` nativas (zero `.style.`) por intenção e status (`auto_reply`, `human_handoff`, `blocked_policy`) + tabela de logs anonimizados |
| 6 | **Guardrails `AI-01`..`AI-07`, Templates & Footer (`#guardrails`)** | Transparência e entrega | Grid `AI-01`–`AI-07`, referências aos templates `n8n`/Apps Script sem credenciais embutidas e assinatura do autor |

---

## 4. Design System (Indigo Operacional & Esmeralda)

- **Indigo Profundo (`--color-primary`):** `#1E1B4B`
- **Indigo Ação (`--color-accent`):** `#4F46E5`
- **Esmeralda Resolução IA (`--color-success`):** `#10B981`
- **Âmbar Transbordo HITL (`--color-warn`):** `#F59E0B`
- **Vermelho Bloqueio Política (`--color-danger`):** `#EF4444`
- **Fundo Lavanda Clara (`--color-bg`):** `#F5F7FF`
- **Superfície Branca (`--color-surface`):** `#FFFFFF`
- **Tinta Primária (`--color-ink`):** `#0F172A`
- **Tipografia:** sans geométrica/sistema + `tabular-nums` em métricas e scores.
- **Breakpoints:** `375px` (mobile), `768px` (tablet), `1280px`/`1440px` (desktop).

---

## 5. Variáveis de Configuração (`.env.example`)

- `SITE_ENV`
- `BRAND_NAME`
- `WHATSAPP_DEMO_NUMBER`
- `N8N_WEBHOOK_URL`
- `LLM_PROVIDER`
- `LLM_CONFIDENCE_THRESHOLD`
- `HUMAN_HANDOFF_WEBHOOK_URL`
- `PRIVACY_SALT`
