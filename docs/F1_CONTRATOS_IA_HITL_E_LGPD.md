# F1 — Contratos de IA, Transbordo Humano (HITL), Guardrails & LGPD

Projeto: **`atende-ia-whatsapp-ops`** (*AtendeIA WhatsApp Ops*)

---

## 1. As 7 Regras de Governança de IA (`AI-01` a `AI-07`)

| Código | Regra | Critério Obrigatório |
|---|---|---|
| **AI-01** | Sanitização de entrada | Remover `<script>`/`<style>`, tags HTML, caracteres de controle e limitar a `1.000` caracteres antes do roteamento |
| **AI-02** | Defesa contra Prompt Injection | Bloquear imediatamente tentativas de sobrescrever instruções, extrair system prompt ou ignorar políticas (`blocked_policy`) |
| **AI-03** | Redação automática de PII (LGPD) | Mascarar **CPF**, **e-mail** e **telefone BR** em texto livre **antes** de gravar em logs ou enviar para LLM externo |
| **AI-04** | Anti-alucinação (Grounding Gate) | Responder automaticamente (`auto_reply`) **somente** quando `grounding_score >= limiar_confianca` (padrão `0.72`) e vinculado a um `kb_id` verificado |
| **AI-05** | Transbordo Humano Obrigatório (HITL) | Pedidos explícitos de atendente humano, reembolso, estorno, cancelamento ou reclamação grave vão direto para `human_handoff` |
| **AI-06** | Anonimização e Anti-Formula Injection | Contato registrado apenas com máscara estrita `/^\(\d{2}\) \*{4,5}-\d{4}$/` + hash SHA-256 (com suporte a `PRIVACY_SALT` server-side); células de planilha sanitizadas com apóstrofo `'` |
| **AI-07** | Autonomia sem Lock-in | Credenciais, tokens LLM, URLs de webhook e `PRIVACY_SALT` exclusivamente via variáveis de ambiente do cliente (`.env` / n8n `$env` / `PropertiesService`) |

---

## 2. Schemas de Dados (JSON)

### `InboundMessage`
```json
{
  "message_id": "MSG-2026-0001",
  "timestamp_iso": "2026-12-30T10:15:00Z",
  "contato_demo": "Simulação Local",
  "whatsapp_mascarado": "(61) *****-1234",
  "contato_hash_sha256": "<64-hex>",
  "mensagem": "Qual o horário de atendimento e endereço?"
}
```

### `TriageDecision`
```json
{
  "decisao": "auto_reply | human_handoff | blocked_policy",
  "intencao": "horario_endereco",
  "kb_id": "KB-01",
  "grounding_score": 0.92,
  "requer_aprovacao_humana": false,
  "motivo_decisao": "Resposta aterrada em KB-01 (score 0.92 >= 0.72).",
  "mensagem_sanitizada": "Qual o horário de atendimento e endereço?",
  "pii_redigido_qtd": 0,
  "resposta_sugerida": "..."
}
```

### `AuditRecord`
```json
{
  "event_id": "AUD-0001",
  "timestamp_iso": "2026-12-30T10:15:00Z",
  "contato_demo": "Simulação Local",
  "whatsapp_mascarado": "(61) *****-1234",
  "contato_hash_sha256": "<64-hex>",
  "decisao": "auto_reply",
  "intencao": "horario_endereco",
  "kb_id": "KB-01",
  "grounding_score": 0.92,
  "pii_redigido_qtd": 0,
  "tempo_resposta_seg": 4.2,
  "modo_envio": "demo_local"
}
```

---

## 3. Regra de Grounding & Limiar (`limiar_confianca`)

- Faixa válida de `limiar_confianca`: `[0.50, 0.95]` (padrão **`0.72`**).
- Valores `bool`, `NaN`, `Infinity` ou fora da faixa são rejeitados com `ValueError`.
- Arredondamento decimal *half-to-even* (`ROUND_HALF_EVEN`) para paridade exata entre `src/triage_engine.py` e `site/assets/js/whatsapp_simulator.js` (F3).
- Se nenhum artigo da `BASE_CONHECIMENTO` atingir `limiar_confianca`, a decisão é **obrigatoriamente** `human_handoff` com mensagem educada avisando que um atendente humano vai assumir (zero invenção de preços, prazos ou políticas!).
