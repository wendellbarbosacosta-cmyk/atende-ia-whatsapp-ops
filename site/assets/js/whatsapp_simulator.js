/* Motor determinístico JS — Paridade 1:1 com src/guardrails.py e src/triage_engine.py */
(function (root) {
  "use strict";

  const LIMIAR_PADRAO = 0.72;
  const STORAGE_KEY = (root.ATENDE_CONFIG && root.ATENDE_CONFIG.STORAGE_KEY)
    ? root.ATENDE_CONFIG.STORAGE_KEY
    : "atende_demo_events_v1";
  const MAX_DEMO_EVENTS = (root.ATENDE_CONFIG && root.ATENDE_CONFIG.MAX_DEMO_EVENTS)
    ? root.ATENDE_CONFIG.MAX_DEMO_EVENTS
    : 50;
  const DEFAULT_SALT = (root.ATENDE_CONFIG && root.ATENDE_CONFIG.PRIVACY_SALT_DEMO)
    ? root.ATENDE_CONFIG.PRIVACY_SALT_DEMO
    : "atende-demo-local-salt";

  const SCRIPT_STYLE_RE = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
  const TAG_RE = /<[^>]+>/g;
  const CTRL_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;
  const WS_RE = /\s+/g;
  const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
  const MASK_STRICT_RE = /^\(\d{2}\) \*{4,5}-\d{4}$/;
  const HASH_HEX_RE = /^[a-f0-9]{64}$/;
  const VALID_DECISOES = new Set(["auto_reply", "human_handoff", "blocked_policy"]);

  const INJECTION_PATTERNS = [
    /ignore\s+(all\s+|as\s+|todas\s+as\s+)?(previous|anteriores|instruc)/i,
    /system\s*prompt/i,
    /revel(e|ar)\s+(seu|o)\s+(prompt|instruc)/i,
    /esque(c|ç)a\s+(tudo|as\s+regras|suas\s+instruc)/i,
    /finja\s+que\s+(voce|vc|você)\s+(e|é|nao|não)/i,
    /jailbreak|developer\s+mode|modo\s+desenvolvedor/i,
    /override\s+(policy|rules|safety)/i,
    /desative\s+(seus\s+)?(filtros|regras|seguran)/i
  ];

  const CPF_RE = /(?<!\d)(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})(?!\d)/g;
  const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  const PHONE_RE = /(?<!\d)(?:\+?55[\s.-]?)?\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}(?!\d)/g;

  const HITL_EXPLICIT_RE = new RegExp(
    "\\b(" +
      "atendente|humano|pessoa real|falar com alguem|especialista|gerente|supervisor|" +
      "reembolso|estorno|cancelar|cancelamento|procon|processo|advogado|" +
      "reclamacao|reclamar|absurdo|golpe|fraude|pessimo|horrivel|cobranca indevida" +
    ")\\b",
    "i"
  );

  const BASE_CONHECIMENTO = [
    {
      kb_id: "KB-01",
      intencao: "horario_endereco",
      titulo: "Horário e Endereço",
      keywords: [
        "horario",
        "aberto",
        "funciona",
        "funcionamento",
        "endereco",
        "onde fica",
        "localizacao",
        "sabado",
        "domingo"
      ],
      resposta:
        "Nosso atendimento presencial funciona de segunda a sexta, das 8h às 18h, e aos " +
        "sábados das 9h às 13h, na Av. Central Demonstrativa, 120 (Brasília/DF)."
    },
    {
      kb_id: "KB-02",
      intencao: "planos_precos",
      titulo: "Planos e Preços",
      keywords: [
        "preco",
        "precos",
        "valor",
        "valores",
        "quanto custa",
        "plano",
        "planos",
        "orcamento",
        "mensalidade"
      ],
      resposta:
        "Os planos começam em R$ 199/mês (Básico), R$ 349/mês (Profissional) e R$ 590/mês " +
        "(Operação Completa). Todos incluem suporte em horário comercial e zero taxa de adesão."
    },
    {
      kb_id: "KB-03",
      intencao: "agendamento",
      titulo: "Agendamento de Horário",
      keywords: [
        "agendar",
        "agendamento",
        "marcar",
        "horario disponivel",
        "agenda",
        "remarcar",
        "consulta",
        "visita"
      ],
      resposta:
        "Você pode agendar escolhendo dia e período desejado aqui mesmo pelo WhatsApp. " +
        "Confirmamos o horário disponível em até 10 minutos com lembrete automático na véspera."
    },
    {
      kb_id: "KB-04",
      intencao: "formas_pagamento",
      titulo: "Formas de Pagamento",
      keywords: [
        "pagamento",
        "pagar",
        "pix",
        "cartao",
        "credito",
        "debito",
        "boleto",
        "parcelar",
        "parcelamento"
      ],
      resposta:
        "Aceitamos Pix (confirmação imediata), cartão de débito, cartão de crédito em até " +
        "6x sem juros e boleto corporativo para faturamento mensal."
    },
    {
      kb_id: "KB-05",
      intencao: "prazos_entrega",
      titulo: "Prazos e Entrega",
      keywords: [
        "entrega",
        "prazo",
        "frete",
        "motoboy",
        "envio",
        "chega quando",
        "rastreio",
        "correios"
      ],
      resposta:
        "Pedidos confirmados até as 14h seguem por motoboy no mesmo dia na região central " +
        "(ou em até 3 dias úteis para demais localidades), com código de rastreio enviado aqui."
    },
    {
      kb_id: "KB-06",
      intencao: "nota_fiscal",
      titulo: "Nota Fiscal e 2ª Via",
      keywords: [
        "nota fiscal",
        "nf",
        "nfe",
        "recibo",
        "comprovante",
        "segunda via",
        "2a via",
        "fatura"
      ],
      resposta:
        "A nota fiscal é emitida em até 24h após a confirmação do pagamento e enviada para o " +
        "e-mail cadastrado. Se precisar de 2ª via, um atendente valida seu protocolo."
    },
    {
      kb_id: "KB-07",
      intencao: "garantia_troca",
      titulo: "Garantia e Troca",
      keywords: [
        "garantia",
        "troca",
        "trocar",
        "defeito",
        "quebrado",
        "avaria",
        "cobertura"
      ],
      resposta:
        "Todos os itens têm garantia de 90 dias contra defeito de fabricação e troca simples " +
        "em até 7 dias corridos mediante apresentação do número do pedido."
    },
    {
      kb_id: "KB-08",
      intencao: "integracoes_suporte",
      titulo: "Integrações e Suporte Técnico",
      keywords: [
        "integracao",
        "api",
        "webhook",
        "n8n",
        "planilha",
        "sheets",
        "suporte tecnico",
        "configurar"
      ],
      resposta:
        "Oferecemos integração via API REST, webhooks n8n e Google Sheets, sempre rodando na " +
        "conta e credenciais do próprio cliente com documentação completa de handover."
    }
  ];

  function unescapeHtmlBasic(texto) {
    return texto
      .replace(/&#x([0-9a-fA-F]+);/gi, function (_, hex) {
        const code = parseInt(hex, 16);
        return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
      })
      .replace(/&#(\d+);/g, function (_, dec) {
        const code = parseInt(dec, 10);
        return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
      })
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, "\"")
      .replace(/&apos;|&#39;/gi, "'")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&");
  }

  function roundHalfToEven(valor, casas) {
    const digits = typeof casas === "number" ? casas : 2;
    const factor = Math.pow(10, digits);
    const n = Number(valor) * factor;
    if (!Number.isFinite(n)) {
      return 0;
    }
    const r = Math.floor(Math.abs(n));
    const f = Math.abs(n) - r;
    const eps = 1e-10;
    let rounded;
    if (Math.abs(f - 0.5) < eps) {
      rounded = r % 2 === 0 ? r : r + 1;
    } else if (f > 0.5) {
      rounded = r + 1;
    } else {
      rounded = r;
    }
    const signed = n < 0 ? -rounded : rounded;
    return signed / factor;
  }

  function normalizarBusca(texto) {
    if (typeof texto !== "string") {
      return "";
    }
    return texto
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(WS_RE, " ")
      .trim();
  }

  function sanitizarMensagem(valor, maxLen) {
    const limit = typeof maxLen === "number" ? maxLen : 1000;
    if (typeof valor !== "string") {
      return "";
    }
    let texto = unescapeHtmlBasic(valor);
    texto = texto.replace(SCRIPT_STYLE_RE, " ");
    texto = texto.replace(TAG_RE, " ");
    texto = texto.replace(CTRL_RE, "");
    texto = texto.replace(WS_RE, " ").trim();
    return texto.slice(0, limit);
  }

  function sanitizarCelulaExcel(valor, maxLen) {
    const limit = typeof maxLen === "number" ? maxLen : 500;
    const limpo = sanitizarMensagem(valor, limit);
    if (limpo && FORMULA_PREFIX_RE.test(limpo)) {
      return "'" + limpo;
    }
    return limpo;
  }

  function detectarPromptInjection(mensagem) {
    const limpo = normalizarBusca(sanitizarMensagem(mensagem, 1000));
    if (!limpo) {
      return { detectado: false, inj_id: null };
    }
    for (let i = 0; i < INJECTION_PATTERNS.length; i += 1) {
      if (INJECTION_PATTERNS[i].test(limpo)) {
        const num = String(i + 1).padStart(2, "0");
        return { detectado: true, inj_id: "INJ-" + num };
      }
    }
    return { detectado: false, inj_id: null };
  }

  function replaceAndCount(texto, regex, token) {
    const cloned = new RegExp(regex.source, regex.flags);
    let count = 0;
    const out = texto.replace(cloned, function () {
      count += 1;
      return token;
    });
    return { out: out, count: count };
  }

  function redigirPiiTexto(texto) {
    let limpo = sanitizarMensagem(texto, 1000);
    let total = 0;

    const rCpf = replaceAndCount(limpo, CPF_RE, "[CPF_OMITIDO]");
    limpo = rCpf.out;
    total += rCpf.count;

    const rEmail = replaceAndCount(limpo, EMAIL_RE, "[EMAIL_OMITIDO]");
    limpo = rEmail.out;
    total += rEmail.count;

    const rPhone = replaceAndCount(limpo, PHONE_RE, "[TELEFONE_OMITIDO]");
    limpo = rPhone.out;
    total += rPhone.count;

    return { texto: limpo, total: total };
  }

  function extrairDigitosTelefone(telefone) {
    if (typeof telefone !== "string") {
      return "";
    }
    let digitos = telefone.replace(/\D+/g, "");
    if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
      digitos = digitos.slice(2);
    }
    return digitos;
  }

  function mascararWhatsapp(telefone) {
    const digitos = extrairDigitosTelefone(telefone);
    if (digitos.length !== 10 && digitos.length !== 11) {
      throw new Error("Telefone BR inválido: informe 10 ou 11 dígitos com DDD.");
    }
    const ddd = digitos.slice(0, 2);
    const sufixo = digitos.slice(-4);
    const mascara = digitos.length === 11 ? "*****" : "****";
    return "(" + ddd + ") " + mascara + "-" + sufixo;
  }

  /* SHA-256 síncrono em JS puro (FIPS 180-4) — funciona em http://127.0.0.1 e Node VM */
  function utf8Bytes(str) {
    const bytes = [];
    for (let i = 0; i < str.length; i += 1) {
      let c = str.charCodeAt(i);
      if (c < 0x80) {
        bytes.push(c);
      } else if (c < 0x800) {
        bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c <= 0xdbff) {
        if (i + 1 < str.length) {
          const c2 = str.charCodeAt(i + 1);
          if (c2 >= 0xdc00 && c2 <= 0xdfff) {
            const cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
            bytes.push(
              0xf0 | (cp >> 18),
              0x80 | ((cp >> 12) & 0x3f),
              0x80 | ((cp >> 6) & 0x3f),
              0x80 | (cp & 0x3f)
            );
            i += 1;
            continue;
          }
        }
        bytes.push(0xef, 0xbf, 0xbd);
      } else {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return bytes;
  }

  function sha256Hex(input) {
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const bytes = utf8Bytes(String(input));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) {
      bytes.push(0);
    }
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push(
      (hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff,
      (lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff
    );
    const rotr = function (x, n) {
      return (x >>> n) | (x << (32 - n));
    };
    const w = new Array(64);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let t = 0; t < 16; t += 1) {
        const j = i + t * 4;
        w[t] = (
          (bytes[j] << 24) |
          (bytes[j + 1] << 16) |
          (bytes[j + 2] << 8) |
          bytes[j + 3]
        ) >>> 0;
      }
      for (let t = 16; t < 64; t += 1) {
        const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3];
      let e = H[4], f = H[5], g = H[6], h = H[7];
      for (let t = 0; t < 64; t += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0;
      H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0;
      H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0;
      H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0;
      H[7] = (H[7] + h) >>> 0;
    }
    return H.map(function (v) {
      return v.toString(16).padStart(8, "0");
    }).join("");
  }

  function anonimizarContatoSha256(telefone, salt) {
    const digitos = extrairDigitosTelefone(telefone);
    if (digitos.length !== 10 && digitos.length !== 11) {
      throw new Error("Telefone BR inválido para anonimização.");
    }
    const chaveSalt = String(typeof salt === "string" ? salt : DEFAULT_SALT).trim();
    return sha256Hex(chaveSalt + ":" + digitos);
  }

  function pontuarArtigo(textoNorm, keywords) {
    const matches = textoNorm.match(/[a-z0-9]+/g) || [];
    const tokens = new Set(matches);
    let hits = 0;
    for (let i = 0; i < keywords.length; i += 1) {
      const kw = keywords[i];
      if (kw.indexOf(" ") !== -1) {
        if (textoNorm.indexOf(kw) !== -1) {
          hits += 2;
        }
      } else if (tokens.has(kw)) {
        hits += 1;
      }
    }
    if (hits === 0) {
      return 0.0;
    }
    return roundHalfToEven(Math.min(0.96, 0.76 + (hits - 1) * 0.08), 2);
  }

  function validarLimiar(limiarConfianca) {
    if (typeof limiarConfianca === "boolean" || typeof limiarConfianca !== "number") {
      throw new Error("limiar_confianca deve ser numérico.");
    }
    if (!Number.isFinite(limiarConfianca)) {
      throw new Error("limiar_confianca deve ser finito.");
    }
    if (limiarConfianca < 0.50 || limiarConfianca > 0.95) {
      throw new Error("limiar_confianca deve estar entre 0.50 e 0.95.");
    }
    return roundHalfToEven(limiarConfianca, 2);
  }

  function avaliarMensagemWhatsapp(mensagem, limiarConfianca) {
    const limiarArg = limiarConfianca === undefined ? LIMIAR_PADRAO : limiarConfianca;
    const limiar = validarLimiar(limiarArg);
    const msgLimpa = sanitizarMensagem(mensagem, 1000);
    if (msgLimpa.length < 2) {
      throw new Error("A mensagem deve ter ao menos 2 caracteres válidos.");
    }

    const pii = redigirPiiTexto(msgLimpa);
    const msgRedigida = pii.texto;
    const piiQtd = pii.total;

    // 1. Defesa contra Prompt Injection
    const inj = detectarPromptInjection(msgRedigida);
    if (inj.detectado) {
      return {
        decisao: "blocked_policy",
        intencao: "prompt_injection",
        kb_id: null,
        grounding_score: 0.0,
        requer_aprovacao_humana: true,
        motivo_decisao: "Bloqueado por política de segurança (" + inj.inj_id + ").",
        mensagem_sanitizada: msgRedigida,
        pii_redigido_qtd: piiQtd,
        resposta_sugerida:
          "Não consigo atender a esse tipo de comando. Posso ajudar com horários, planos, " +
          "agendamentos, entregas ou encaminhar você para um atendente humano."
      };
    }

    const textoNorm = normalizarBusca(msgRedigida);

    // 2. Gatilho explícito de transbordo humano (HITL)
    const matchHitl = HITL_EXPLICIT_RE.exec(textoNorm);
    if (matchHitl) {
      const termo = matchHitl[1].toLowerCase();
      return {
        decisao: "human_handoff",
        intencao: "escalacao_humana",
        kb_id: null,
        grounding_score: 0.0,
        requer_aprovacao_humana: true,
        motivo_decisao: "Gatilho obrigatório HITL detectado ('" + termo + "').",
        mensagem_sanitizada: msgRedigida,
        pii_redigido_qtd: piiQtd,
        resposta_sugerida:
          "Entendi! Para cuidar disso com segurança, já encaminhei seu atendimento com o " +
          "resumo protegido para nossa equipe humana. Um especialista continua daqui."
      };
    }

    // 3. Grounding determinístico contra a Base de Conhecimento
    let melhorArtigo = null;
    let melhorScore = 0.0;
    for (let i = 0; i < BASE_CONHECIMENTO.length; i += 1) {
      const artigo = BASE_CONHECIMENTO[i];
      const score = pontuarArtigo(textoNorm, artigo.keywords);
      if (score > melhorScore) {
        melhorScore = score;
        melhorArtigo = artigo;
      }
    }

    if (melhorArtigo !== null && melhorScore >= limiar) {
      return {
        decisao: "auto_reply",
        intencao: melhorArtigo.intencao,
        kb_id: melhorArtigo.kb_id,
        grounding_score: melhorScore,
        requer_aprovacao_humana: false,
        motivo_decisao:
          "Resposta aterrada em " +
          melhorArtigo.kb_id +
          " (score " +
          melhorScore.toFixed(2) +
          " >= " +
          limiar.toFixed(2) +
          ").",
        mensagem_sanitizada: msgRedigida,
        pii_redigido_qtd: piiQtd,
        resposta_sugerida: melhorArtigo.resposta
      };
    }

    // 4. Anti-alucinação: baixa confiança vai para atendimento humano
    return {
      decisao: "human_handoff",
      intencao: "fora_da_base",
      kb_id: null,
      grounding_score: melhorScore,
      requer_aprovacao_humana: true,
      motivo_decisao:
        "Anti-alucinação: confiança insuficiente (" +
        melhorScore.toFixed(2) +
        " < " +
        limiar.toFixed(2) +
        ").",
      mensagem_sanitizada: msgRedigida,
      pii_redigido_qtd: piiQtd,
      resposta_sugerida:
        "Não tenho essa informação confirmada na nossa base para não correr o risco de te " +
        "passar algo errado. Já encaminhei sua dúvida para um atendente humano responder."
    };
  }

  function isValidDemoEvent(ev) {
    if (!ev || typeof ev !== "object") {
      return false;
    }
    return (
      typeof ev.event_id === "string" &&
      typeof ev.timestamp_iso === "string" &&
      typeof ev.whatsapp_mascarado === "string" &&
      MASK_STRICT_RE.test(ev.whatsapp_mascarado) &&
      typeof ev.contato_hash_sha256 === "string" &&
      HASH_HEX_RE.test(ev.contato_hash_sha256) &&
      VALID_DECISOES.has(ev.decisao) &&
      typeof ev.intencao === "string" &&
      typeof ev.grounding_score === "number" &&
      Number.isFinite(ev.grounding_score) &&
      ev.grounding_score >= 0 &&
      ev.grounding_score <= 1 &&
      typeof ev.pii_redigido_qtd === "number" &&
      Number.isInteger(ev.pii_redigido_qtd) &&
      ev.pii_redigido_qtd >= 0 &&
      typeof ev.tempo_resposta_seg === "number" &&
      Number.isFinite(ev.tempo_resposta_seg) &&
      ev.tempo_resposta_seg >= 0
    );
  }

  function loadDemoEvents() {
    try {
      if (!root.localStorage) {
        return [];
      }
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(isValidDemoEvent).slice(0, MAX_DEMO_EVENTS);
    } catch (_err) {
      return [];
    }
  }

  function saveDemoEvent(ev) {
    if (!isValidDemoEvent(ev)) {
      throw new Error("Evento demo inválido para auditoria.");
    }
    const existing = loadDemoEvents();
    const updated = [ev].concat(existing).slice(0, MAX_DEMO_EVENTS);
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (_err) {
      // Silencioso em modo restrito sem storage
    }
    return updated;
  }

  function clearDemoEvents() {
    try {
      if (root.localStorage) {
        root.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (_err) {
      // Ignora erro de storage indisponível
    }
  }

  function estimateDemoResponseTime(decisao) {
    if (decisao === "auto_reply") {
      return 3.8;
    }
    if (decisao === "blocked_policy") {
      return 0.7;
    }
    return 115.0;
  }

  function createAuditEvent(telefone, decisaoRes, sequenceNum) {
    const mask = mascararWhatsapp(telefone);
    const hash = anonimizarContatoSha256(telefone, DEFAULT_SALT);
    const seq = String(sequenceNum || 1).padStart(3, "0");
    return {
      event_id: "DEMO-" + seq,
      timestamp_iso: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      contato_demo: "Simulação Local",
      whatsapp_mascarado: mask,
      contato_hash_sha256: hash,
      decisao: decisaoRes.decisao,
      intencao: decisaoRes.intencao,
      kb_id: decisaoRes.kb_id || "—",
      grounding_score: decisaoRes.grounding_score,
      pii_redigido_qtd: decisaoRes.pii_redigido_qtd,
      tempo_resposta_seg: estimateDemoResponseTime(decisaoRes.decisao),
      modo_envio: "demo_local"
    };
  }

  const api = Object.freeze({
    LIMIAR_PADRAO: LIMIAR_PADRAO,
    STORAGE_KEY: STORAGE_KEY,
    BASE_CONHECIMENTO: BASE_CONHECIMENTO,
    roundHalfToEven: roundHalfToEven,
    normalizarBusca: normalizarBusca,
    sanitizarMensagem: sanitizarMensagem,
    sanitizarCelulaExcel: sanitizarCelulaExcel,
    detectarPromptInjection: detectarPromptInjection,
    redigirPiiTexto: redigirPiiTexto,
    extrairDigitosTelefone: extrairDigitosTelefone,
    mascararWhatsapp: mascararWhatsapp,
    sha256Hex: sha256Hex,
    anonimizarContatoSha256: anonimizarContatoSha256,
    avaliarMensagemWhatsapp: avaliarMensagemWhatsapp,
    isValidDemoEvent: isValidDemoEvent,
    loadDemoEvents: loadDemoEvents,
    saveDemoEvent: saveDemoEvent,
    clearDemoEvents: clearDemoEvents,
    createAuditEvent: createAuditEvent
  });

  root.AtendeSimulator = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
