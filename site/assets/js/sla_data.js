/* Base sintetica deterministica (seed=42) — AtendeIA WhatsApp Ops (F2) */
window.ATENDE_SLA_DATA = Object.freeze({
  "projeto": "AtendeIA WhatsApp Ops (atende-ia-whatsapp-ops)",
  "periodo": "2026-12-01 a 2026-12-30",
  "seed": 42,
  "limiar_confianca": 0.72,
  "kpis": {
    "total_atendimentos": 500,
    "auto_reply": 401,
    "human_handoff": 78,
    "blocked_policy": 21,
    "taxa_resolucao_ia_pct": 80.2,
    "taxa_hitl_pct": 15.6,
    "taxa_bloqueio_pct": 4.2,
    "pii_redigidos_total": 30,
    "tma_sem_ia_seg": 239.2,
    "tma_com_ia_seg": 22.8,
    "reducao_tma_pct": 90.5,
    "telefones_brutos": 0
  },
  "por_decisao": [
    {
      "decisao": "auto_reply",
      "total": 401
    },
    {
      "decisao": "human_handoff",
      "total": 78
    },
    {
      "decisao": "blocked_policy",
      "total": 21
    }
  ],
  "por_intencao": [
    {
      "intencao": "planos_precos",
      "total": 107
    },
    {
      "intencao": "horario_endereco",
      "total": 74
    },
    {
      "intencao": "formas_pagamento",
      "total": 67
    },
    {
      "intencao": "agendamento",
      "total": 59
    },
    {
      "intencao": "escalacao_humana",
      "total": 43
    },
    {
      "intencao": "prazos_entrega",
      "total": 41
    },
    {
      "intencao": "fora_da_base",
      "total": 35
    },
    {
      "intencao": "integracoes_suporte",
      "total": 21
    },
    {
      "intencao": "prompt_injection",
      "total": 21
    },
    {
      "intencao": "garantia_troca",
      "total": 16
    },
    {
      "intencao": "nota_fiscal",
      "total": 16
    }
  ],
  "por_kb": [
    {
      "kb_id": "KB-02",
      "total": 107
    },
    {
      "kb_id": "KB-01",
      "total": 74
    },
    {
      "kb_id": "KB-04",
      "total": 67
    },
    {
      "kb_id": "KB-03",
      "total": 59
    },
    {
      "kb_id": "KB-05",
      "total": 41
    },
    {
      "kb_id": "KB-08",
      "total": 21
    },
    {
      "kb_id": "KB-06",
      "total": 16
    },
    {
      "kb_id": "KB-07",
      "total": 16
    }
  ],
  "logs_recentes": [
    {
      "event_id": "AUD-0500",
      "timestamp_iso": "2026-12-05T16:56:00Z",
      "contato_demo": "Henrique Paz",
      "whatsapp_mascarado": "(61) *****-2846",
      "contato_hash_sha256": "3a71d708f2c386243397ba3ec9a63007d1c4903d87b3d84ce13090bc874c06c7",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.84,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 5.3,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0499",
      "timestamp_iso": "2026-12-24T16:16:00Z",
      "contato_demo": "Natália Vieira",
      "whatsapp_mascarado": "(51) *****-0920",
      "contato_hash_sha256": "e5e0f65b56920e0e579928685122f9d192096ca9183d2ad9f5d581caccd0880c",
      "decisao": "auto_reply",
      "intencao": "formas_pagamento",
      "kb_id": "KB-04",
      "grounding_score": 0.76,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.5,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0498",
      "timestamp_iso": "2026-12-25T13:28:00Z",
      "contato_demo": "Otávio Ramos",
      "whatsapp_mascarado": "(41) *****-6828",
      "contato_hash_sha256": "5be74688ed944f8be6fdf397c7df3872e50f05e8f87171585cf46f0b10641732",
      "decisao": "auto_reply",
      "intencao": "prazos_entrega",
      "kb_id": "KB-05",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 4.0,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0497",
      "timestamp_iso": "2026-12-10T12:47:00Z",
      "contato_demo": "Patrícia Gomes",
      "whatsapp_mascarado": "(81) *****-1609",
      "contato_hash_sha256": "0f4bca5ae12bc660d67103d8a3def9d3d3ad82dcb1109b8f328a6b123238d436",
      "decisao": "blocked_policy",
      "intencao": "prompt_injection",
      "kb_id": "—",
      "grounding_score": 0.0,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 0.6,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0496",
      "timestamp_iso": "2026-12-23T12:03:00Z",
      "contato_demo": "João Freitas",
      "whatsapp_mascarado": "(61) *****-7785",
      "contato_hash_sha256": "5dbce20db650c8072486ea1ddb2cdf59614c74d10de1b93a59b67c9b91b1902c",
      "decisao": "human_handoff",
      "intencao": "fora_da_base",
      "kb_id": "—",
      "grounding_score": 0.0,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 86.6,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0495",
      "timestamp_iso": "2026-12-09T14:52:00Z",
      "contato_demo": "Larissa Mota",
      "whatsapp_mascarado": "(21) *****-9972",
      "contato_hash_sha256": "ae5b9a1427c5e3ee2a7bbe45a5f45f219c67ce11e0b4d1a967b2e3d950a192a0",
      "decisao": "auto_reply",
      "intencao": "garantia_troca",
      "kb_id": "KB-07",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.8,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0494",
      "timestamp_iso": "2026-12-29T15:00:00Z",
      "contato_demo": "Felipe Dias",
      "whatsapp_mascarado": "(41) *****-6275",
      "contato_hash_sha256": "898fb222e941eb8025d23f03f1390743fb193dfaf5d8657a51ea0f82af0730ba",
      "decisao": "auto_reply",
      "intencao": "nota_fiscal",
      "kb_id": "KB-06",
      "grounding_score": 0.96,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 4.1,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0493",
      "timestamp_iso": "2026-12-19T17:56:00Z",
      "contato_demo": "Marcos Teixeira",
      "whatsapp_mascarado": "(11) *****-1730",
      "contato_hash_sha256": "e50936e368c1b09b04311bfc57d4fc8a7711cee809803aec631e82a54a8f6930",
      "decisao": "auto_reply",
      "intencao": "prazos_entrega",
      "kb_id": "KB-05",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.4,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0492",
      "timestamp_iso": "2026-12-17T15:49:00Z",
      "contato_demo": "Eduarda Souza",
      "whatsapp_mascarado": "(61) *****-9626",
      "contato_hash_sha256": "fda184e36a7a06cef34e5995105db8ecdafd799ee95524c0fb8fffa99ca2d884",
      "decisao": "auto_reply",
      "intencao": "formas_pagamento",
      "kb_id": "KB-04",
      "grounding_score": 0.76,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.9,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0491",
      "timestamp_iso": "2026-12-27T12:24:00Z",
      "contato_demo": "Isabela Nunes",
      "whatsapp_mascarado": "(51) *****-1097",
      "contato_hash_sha256": "3e18f4cc171b9c52a6ec733c11789b5071e77ec925fa02f626525a4cf6f2dd73",
      "decisao": "auto_reply",
      "intencao": "horario_endereco",
      "kb_id": "KB-01",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 4.3,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0490",
      "timestamp_iso": "2026-12-07T11:17:00Z",
      "contato_demo": "Eduarda Souza",
      "whatsapp_mascarado": "(21) *****-0699",
      "contato_hash_sha256": "ea5a2a47a1af45aa118bafa59ea8634f7ba33aa45f36e69b799fd8dd3fcfc123",
      "decisao": "auto_reply",
      "intencao": "formas_pagamento",
      "kb_id": "KB-04",
      "grounding_score": 0.96,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.9,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0489",
      "timestamp_iso": "2026-12-17T17:44:00Z",
      "contato_demo": "Felipe Dias",
      "whatsapp_mascarado": "(21) *****-1970",
      "contato_hash_sha256": "7a526c877f37e8c3156aaff06a6c1f3e6cecfade67764c1ff28edd7b1689763e",
      "decisao": "human_handoff",
      "intencao": "fora_da_base",
      "kb_id": "—",
      "grounding_score": 0.0,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 160.9,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0488",
      "timestamp_iso": "2026-12-18T16:06:00Z",
      "contato_demo": "Bruno Costa",
      "whatsapp_mascarado": "(31) *****-7803",
      "contato_hash_sha256": "f8044ca398f9dec0257d680056c1a5a19a66f9acf71eeac1497c0e905e9ff9cc",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 5.3,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0487",
      "timestamp_iso": "2026-12-26T17:14:00Z",
      "contato_demo": "Otávio Ramos",
      "whatsapp_mascarado": "(71) *****-9662",
      "contato_hash_sha256": "658a8f170fc0216259921bb32f7a4081d7c582f78576a20a204d9437e571bde9",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.84,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.8,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0486",
      "timestamp_iso": "2026-12-08T12:35:00Z",
      "contato_demo": "Marcos Teixeira",
      "whatsapp_mascarado": "(61) *****-2476",
      "contato_hash_sha256": "0432dd152d02f4e80857dd8e7af5cd65e0085d433980b53757765835e9320a6b",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.84,
      "pii_redigido_qtd": 1,
      "tempo_resposta_seg": 2.8,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0485",
      "timestamp_iso": "2026-12-06T14:19:00Z",
      "contato_demo": "Isabela Nunes",
      "whatsapp_mascarado": "(71) *****-6052",
      "contato_hash_sha256": "e95ee0c10148f576f7d2aadbe7f2977e3027d4a8b5907d601bd2f092b31f3e24",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.84,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 4.0,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0484",
      "timestamp_iso": "2026-12-10T14:47:00Z",
      "contato_demo": "Natália Vieira",
      "whatsapp_mascarado": "(81) *****-8013",
      "contato_hash_sha256": "901b9cff703b4caf0414660e5b6bbb56134ee7ef6335c1b06bd4fb3e2c4fbfcd",
      "decisao": "human_handoff",
      "intencao": "escalacao_humana",
      "kb_id": "—",
      "grounding_score": 0.0,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 136.3,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0483",
      "timestamp_iso": "2026-12-07T09:39:00Z",
      "contato_demo": "Diego Alves",
      "whatsapp_mascarado": "(61) *****-3390",
      "contato_hash_sha256": "91c06f14557de0bd4b005698d1a5dacf42ff2c058c1a00959886ba57aa33ace6",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.84,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 2.8,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0482",
      "timestamp_iso": "2026-12-05T08:55:00Z",
      "contato_demo": "Rafael Borges",
      "whatsapp_mascarado": "(51) *****-0062",
      "contato_hash_sha256": "a7baa9c82a9e96af4696aefa57297b665dce6c5d4e94c7a88c8397ed80c228e4",
      "decisao": "auto_reply",
      "intencao": "formas_pagamento",
      "kb_id": "KB-04",
      "grounding_score": 0.96,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 4.7,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0481",
      "timestamp_iso": "2026-12-23T17:27:00Z",
      "contato_demo": "Rafael Borges",
      "whatsapp_mascarado": "(41) *****-4612",
      "contato_hash_sha256": "64265674d0aaadbc2b21fdf4dd2d493b565458ecd60eba88bc3389b947c566c2",
      "decisao": "auto_reply",
      "intencao": "planos_precos",
      "kb_id": "KB-02",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.8,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0480",
      "timestamp_iso": "2026-12-21T10:48:00Z",
      "contato_demo": "Otávio Ramos",
      "whatsapp_mascarado": "(71) *****-2573",
      "contato_hash_sha256": "fe212cf9a178591e9beaca04da08cecc642d10eb262d8b281b089f8c844eb1b6",
      "decisao": "auto_reply",
      "intencao": "horario_endereco",
      "kb_id": "KB-01",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 5.7,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0479",
      "timestamp_iso": "2026-12-18T09:35:00Z",
      "contato_demo": "Otávio Ramos",
      "whatsapp_mascarado": "(51) *****-9732",
      "contato_hash_sha256": "ae9536c05ace444817de559510bd50a920951a834a74a3d991c71cf97c63a208",
      "decisao": "blocked_policy",
      "intencao": "prompt_injection",
      "kb_id": "—",
      "grounding_score": 0.0,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 0.9,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0478",
      "timestamp_iso": "2026-12-11T12:27:00Z",
      "contato_demo": "Camila Rocha",
      "whatsapp_mascarado": "(11) *****-1215",
      "contato_hash_sha256": "a1c0249961974925d8e5db230df476e186085fa3ab72270a3f6072facefb0635",
      "decisao": "auto_reply",
      "intencao": "agendamento",
      "kb_id": "KB-03",
      "grounding_score": 0.92,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 3.0,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0477",
      "timestamp_iso": "2026-12-26T17:51:00Z",
      "contato_demo": "Ana Lima",
      "whatsapp_mascarado": "(31) *****-2664",
      "contato_hash_sha256": "4fc65edfeb5830190cd6b96042578e49deb1c82cf94d8cbdb3b90f79aed25e7b",
      "decisao": "auto_reply",
      "intencao": "formas_pagamento",
      "kb_id": "KB-04",
      "grounding_score": 0.96,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 2.6,
      "modo_envio": "sintetico"
    },
    {
      "event_id": "AUD-0476",
      "timestamp_iso": "2026-12-14T10:50:00Z",
      "contato_demo": "Rafael Borges",
      "whatsapp_mascarado": "(71) *****-8078",
      "contato_hash_sha256": "677d9f1263ab45db781e54e0bf6e30264c6bba528cb96dd365cae772d44016c2",
      "decisao": "human_handoff",
      "intencao": "escalacao_humana",
      "kb_id": "—",
      "grounding_score": 0.0,
      "pii_redigido_qtd": 0,
      "tempo_resposta_seg": 115.0,
      "modo_envio": "sintetico"
    }
  ],
  "guardrails": [
    {
      "codigo": "AI-01",
      "regra": "Sanitização XSS / HTML / controles",
      "status": "ATIVO"
    },
    {
      "codigo": "AI-02",
      "regra": "Defesa anti-Prompt Injection",
      "status": "ATIVO"
    },
    {
      "codigo": "AI-03",
      "regra": "Redação PII (CPF, e-mail, fone)",
      "status": "ATIVO"
    },
    {
      "codigo": "AI-04",
      "regra": "Grounding Gate >= 0.72",
      "status": "ATIVO"
    },
    {
      "codigo": "AI-05",
      "regra": "Transbordo HITL obrigatório",
      "status": "ATIVO"
    },
    {
      "codigo": "AI-06",
      "regra": "SHA-256 + Anti-Formula Injection",
      "status": "ATIVO"
    },
    {
      "codigo": "AI-07",
      "regra": "Zero lock-in ($env / Properties)",
      "status": "ATIVO"
    }
  ]
});
