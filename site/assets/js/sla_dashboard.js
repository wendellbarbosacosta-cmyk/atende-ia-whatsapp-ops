/* Dashboard de SLA, Auditoria e Simulador — DOM seguro, compativel com CSP estrita */
(function () {
  "use strict";

  const BASE = window.ATENDE_SLA_DATA;
  const CFG = window.ATENDE_CONFIG;
  const SIM = window.AtendeSimulator;

  if (!BASE || !CFG || !SIM) {
    return;
  }

  const DECISION_LABELS = {
    auto_reply: "Resolução IA (auto_reply)",
    human_handoff: "Transbordo HITL (human_handoff)",
    blocked_policy: "Bloqueio Política (blocked_policy)"
  };

  const DECISION_CLASSES = {
    auto_reply: { badge: "badge-auto", progress: "progress-success" },
    human_handoff: { badge: "badge-hitl", progress: "progress-warn" },
    blocked_policy: { badge: "badge-blocked", progress: "progress-danger" }
  };

  const INTENTION_LABELS = {
    planos_precos: "Planos e Preços",
    horario_endereco: "Horário e Endereço",
    formas_pagamento: "Formas de Pagamento",
    agendamento: "Agendamento",
    escalacao_humana: "Escalação Humana (HITL)",
    prazos_entrega: "Prazos e Entrega",
    fora_da_base: "Fora da Base (Anti-alucinação)",
    integracoes_suporte: "Integrações & Suporte",
    prompt_injection: "Prompt Injection (Bloqueado)",
    garantia_troca: "Garantia e Troca",
    nota_fiscal: "Nota Fiscal / 2ª Via"
  };

  const state = {
    filterDecisao: "all",
    demoEvents: SIM.loadDemoEvents(),
    nextDemoSeq: 1,
    lastResult: null
  };
  state.nextDemoSeq = state.demoEvents.reduce(function (mx, ev) {
    const m = /^DEMO-(\d+)$/.exec(ev.event_id || "");
    return m ? Math.max(mx, Number(m[1]) + 1) : mx;
  }, 1);

  function el(id) {
    return document.getElementById(id);
  }

  function fmtInt(n) {
    return Number(n).toLocaleString("pt-BR");
  }

  function fmtDec(n, digits) {
    const d = typeof digits === "number" ? digits : 1;
    return Number(n).toLocaleString("pt-BR", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fmtIsoShort(iso) {
    if (typeof iso !== "string" || iso.length < 16) {
      return "—";
    }
    return iso.slice(0, 10) + " " + iso.slice(11, 16);
  }

  function setText(id, text) {
    const node = el(id);
    if (node) {
      node.textContent = text;
    }
  }

  function computeConsolidated(base, demoEvents) {
    const baseK = base.kpis;
    const totalBase = baseK.total_atendimentos;
    const demoCount = demoEvents.length;
    const total = totalBase + demoCount;

    const decMap = new Map([
      ["auto_reply", baseK.auto_reply],
      ["human_handoff", baseK.human_handoff],
      ["blocked_policy", baseK.blocked_policy]
    ]);

    const intMap = new Map();
    base.por_intencao.forEach(function (item) {
      intMap.set(item.intencao, item.total);
    });

    const kbMap = new Map();
    base.por_kb.forEach(function (item) {
      kbMap.set(item.kb_id, item.total);
    });

    let piiTotal = baseK.pii_redigidos_total;
    let demoTempoSum = 0;

    demoEvents.forEach(function (ev) {
      decMap.set(ev.decisao, (decMap.get(ev.decisao) || 0) + 1);
      intMap.set(ev.intencao, (intMap.get(ev.intencao) || 0) + 1);
      if (ev.kb_id && ev.kb_id !== "—") {
        kbMap.set(ev.kb_id, (kbMap.get(ev.kb_id) || 0) + 1);
      }
      piiTotal += ev.pii_redigido_qtd;
      demoTempoSum += ev.tempo_resposta_seg;
    });

    const autoCnt = decMap.get("auto_reply") || 0;
    const hitlCnt = decMap.get("human_handoff") || 0;
    const blockedCnt = decMap.get("blocked_policy") || 0;

    const autoPct = SIM.roundHalfToEven((autoCnt / total) * 100, 1);
    const hitlPct = SIM.roundHalfToEven((hitlCnt / total) * 100, 1);
    const blockedPct = SIM.roundHalfToEven((blockedCnt / total) * 100, 1);

    const tmaSemIa = baseK.tma_sem_ia_seg;
    const tmaComIa = demoCount === 0
      ? baseK.tma_com_ia_seg
      : SIM.roundHalfToEven(((baseK.tma_com_ia_seg * totalBase) + demoTempoSum) / total, 1);
    const reducaoTmaPct = demoCount === 0
      ? baseK.reducao_tma_pct
      : SIM.roundHalfToEven(((tmaSemIa - tmaComIa) / tmaSemIa) * 100, 1);

    const porDecisao = [
      { decisao: "auto_reply", total: autoCnt },
      { decisao: "human_handoff", total: hitlCnt },
      { decisao: "blocked_policy", total: blockedCnt }
    ];

    const porIntencao = Array.from(intMap.entries())
      .map(function (entry) {
        return { intencao: entry[0], total: entry[1] };
      })
      .sort(function (a, b) {
        if (b.total !== a.total) {
          return b.total - a.total;
        }
        return a.intencao.localeCompare(b.intencao);
      });

    const porKb = Array.from(kbMap.entries())
      .map(function (entry) {
        return { kb_id: entry[0], total: entry[1] };
      })
      .sort(function (a, b) {
        if (b.total !== a.total) {
          return b.total - a.total;
        }
        return a.kb_id.localeCompare(b.kb_id);
      });

    const logs = demoEvents.concat(base.logs_recentes);

    return {
      demoCount: demoCount,
      kpis: {
        total_atendimentos: total,
        auto_reply: autoCnt,
        human_handoff: hitlCnt,
        blocked_policy: blockedCnt,
        taxa_resolucao_ia_pct: autoPct,
        taxa_hitl_pct: hitlPct,
        taxa_bloqueio_pct: blockedPct,
        pii_redigidos_total: piiTotal,
        tma_sem_ia_seg: tmaSemIa,
        tma_com_ia_seg: tmaComIa,
        reducao_tma_pct: reducaoTmaPct,
        telefones_brutos: 0
      },
      por_decisao: porDecisao,
      por_intencao: porIntencao,
      por_kb: porKb,
      logs: logs
    };
  }

  function renderBars(containerId, items, maxVal, labelFn, progressClassFn) {
    const container = el(containerId);
    if (!container) {
      return;
    }
    const safeMax = Math.max(1, maxVal);
    const frag = document.createDocumentFragment();

    items.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "bar-row";

      const head = document.createElement("div");
      head.className = "bar-head";

      const name = document.createElement("span");
      name.className = "bar-name";
      name.textContent = labelFn(item);

      const val = document.createElement("span");
      val.className = "bar-val tabular";
      val.textContent = fmtInt(item.total);

      head.appendChild(name);
      head.appendChild(val);

      const prog = document.createElement("progress");
      prog.className = "metric-bar " + progressClassFn(item);
      prog.max = safeMax;
      prog.value = item.total;
      prog.setAttribute("aria-label", labelFn(item) + ": " + item.total);

      row.appendChild(head);
      row.appendChild(prog);
      frag.appendChild(row);
    });

    container.replaceChildren(frag);
  }

  function makeCell(text, className) {
    const td = document.createElement("td");
    if (className) {
      td.className = className;
    }
    td.textContent = text;
    return td;
  }

  function renderAuditTable(logs) {
    const tbody = el("audit-tbody");
    if (!tbody) {
      return;
    }
    const filtered = state.filterDecisao === "all"
      ? logs
      : logs.filter(function (row) {
        return row.decisao === state.filterDecisao;
      });

    const visible = filtered.slice(0, 30);
    const frag = document.createDocumentFragment();

    if (visible.length === 0) {
      const tr = document.createElement("tr");
      tr.className = "is-empty";
      const td = document.createElement("td");
      td.colSpan = 11;
      td.textContent = "Nenhum registro encontrado para o filtro selecionado.";
      tr.appendChild(td);
      frag.appendChild(tr);
      tbody.replaceChildren(frag);
      return;
    }

    visible.forEach(function (row) {
      const tr = document.createElement("tr");
      const eventTd = document.createElement("td");
      const eventCode = document.createElement("code");
      eventCode.textContent = row.event_id;
      eventTd.appendChild(eventCode);
      tr.appendChild(eventTd);

      tr.appendChild(makeCell(fmtIsoShort(row.timestamp_iso), "tabular"));
      tr.appendChild(makeCell(row.contato_demo || "Simulação Local"));
      tr.appendChild(makeCell(row.whatsapp_mascarado, "tabular"));

      const decTd = document.createElement("td");
      const decBadge = document.createElement("span");
      const cls = DECISION_CLASSES[row.decisao] ? DECISION_CLASSES[row.decisao].badge : "badge-auto";
      decBadge.className = "badge " + cls;
      decBadge.textContent = row.decisao;
      decTd.appendChild(decBadge);
      tr.appendChild(decTd);

      tr.appendChild(makeCell(row.intencao));
      tr.appendChild(makeCell(row.kb_id || "—", "tabular"));
      tr.appendChild(makeCell(Number(row.grounding_score).toFixed(2), "tabular"));
      tr.appendChild(makeCell(String(row.pii_redigido_qtd), "tabular"));
      tr.appendChild(makeCell(fmtDec(row.tempo_resposta_seg, 1) + " s", "tabular"));

      const oriTd = document.createElement("td");
      const oriBadge = document.createElement("span");
      oriBadge.className = row.modo_envio === "demo_local"
        ? "badge badge-origin-live"
        : "badge badge-origin";
      oriBadge.textContent = row.modo_envio || "sintetico";
      oriTd.appendChild(oriBadge);
      tr.appendChild(oriTd);

      frag.appendChild(tr);
    });

    tbody.replaceChildren(frag);
  }

  function renderGuardrails() {
    const grid = el("guardrails-grid");
    if (!grid) {
      return;
    }
    const frag = document.createDocumentFragment();
    BASE.guardrails.forEach(function (g) {
      const card = document.createElement("article");
      card.className = "guardrail-card";

      const top = document.createElement("div");
      top.className = "guardrail-top";

      const code = document.createElement("span");
      code.className = "guardrail-code";
      code.textContent = g.codigo;

      const status = document.createElement("span");
      status.className = "badge badge-auto";
      status.textContent = g.status;

      top.appendChild(code);
      top.appendChild(status);

      const rule = document.createElement("p");
      rule.className = "guardrail-rule";
      rule.textContent = g.regra;

      card.appendChild(top);
      card.appendChild(rule);
      frag.appendChild(card);
    });
    grid.replaceChildren(frag);
  }

  function renderDashboard() {
    const data = computeConsolidated(BASE, state.demoEvents);
    const k = data.kpis;

    setText("hero-auto-pct", fmtDec(k.taxa_resolucao_ia_pct, 1) + "%");
    setText("hero-tma-red", "-" + fmtDec(k.reducao_tma_pct, 1) + "%");
    setText("hero-raw-phones", fmtInt(k.telefones_brutos));

    setText("kpi-period", "Período: " + BASE.periodo);
    setText("kpi-total", fmtInt(k.total_atendimentos));
    setText(
      "kpi-total-sub",
      data.demoCount > 0
        ? BASE.kpis.total_atendimentos + " sintéticos + " + data.demoCount + " demo da sessão"
        : "Base sintética (seed=" + BASE.seed + ")"
    );

    setText("kpi-auto", fmtInt(k.auto_reply));
    setText("kpi-auto-pct", fmtDec(k.taxa_resolucao_ia_pct, 1) + "% do volume");
    setText("kpi-hitl", fmtInt(k.human_handoff));
    setText("kpi-hitl-pct", fmtDec(k.taxa_hitl_pct, 1) + "% escalados");
    setText("kpi-blocked", fmtInt(k.blocked_policy));
    setText("kpi-blocked-pct", fmtDec(k.taxa_bloqueio_pct, 1) + "% injections barrados");
    setText("kpi-tma", fmtDec(k.tma_com_ia_seg, 1) + " s");
    setText(
      "kpi-tma-sub",
      "De " + fmtDec(k.tma_sem_ia_seg, 1) + " s (-" + fmtDec(k.reducao_tma_pct, 1) + "%)"
    );
    setText("kpi-pii", fmtInt(k.pii_redigidos_total));
    setText("kpi-phones-sub", k.telefones_brutos + " telefones brutos nos logs");

    const liveBadge = el("demo-live-badge");
    const clearBtn = el("btn-clear-demo");
    if (liveBadge) {
      if (data.demoCount > 0) {
        liveBadge.classList.remove("is-hidden");
        liveBadge.textContent = "Demo ao vivo (+" + data.demoCount + ")";
      } else {
        liveBadge.classList.add("is-hidden");
        liveBadge.textContent = "Demo ao vivo";
      }
    }
    if (clearBtn) {
      clearBtn.disabled = data.demoCount === 0;
    }

    renderBars(
      "bars-decisao",
      data.por_decisao,
      k.total_atendimentos,
      function (item) {
        return DECISION_LABELS[item.decisao] || item.decisao;
      },
      function (item) {
        return DECISION_CLASSES[item.decisao] ? DECISION_CLASSES[item.decisao].progress : "";
      }
    );

    const maxKb = data.por_kb.reduce(function (m, x) {
      return Math.max(m, x.total);
    }, 1);
    renderBars(
      "bars-kb",
      data.por_kb,
      maxKb,
      function (item) {
        return item.kb_id;
      },
      function () {
        return "progress-success";
      }
    );

    const maxInt = data.por_intencao.reduce(function (m, x) {
      return Math.max(m, x.total);
    }, 1);
    renderBars(
      "bars-intencao",
      data.por_intencao,
      maxInt,
      function (item) {
        return INTENTION_LABELS[item.intencao] || item.intencao;
      },
      function (item) {
        if (item.intencao === "prompt_injection") {
          return "progress-danger";
        }
        if (item.intencao === "escalacao_humana" || item.intencao === "fora_da_base") {
          return "progress-warn";
        }
        return "";
      }
    );

    renderAuditTable(data.logs);
  }

  function renderSimulationResult(res, auditEvent) {
    const badge = el("res-decisao-badge");
    if (badge) {
      const cls = DECISION_CLASSES[res.decisao] ? DECISION_CLASSES[res.decisao].badge : "badge-auto";
      badge.className = "badge " + cls;
      badge.textContent = res.decisao;
    }

    setText("res-score", Number(res.grounding_score).toFixed(2));
    setText("res-chat-meta", "Cliente demo · " + auditEvent.whatsapp_mascarado);
    setText("res-msg-sanitizada", res.mensagem_sanitizada);
    setText(
      "res-bot-meta",
      res.decisao === "auto_reply"
        ? "AtendeIA · Resposta aterrada (" + res.kb_id + ")"
        : res.decisao === "blocked_policy"
          ? "AtendeIA · Bloqueio de segurança"
          : "AtendeIA · Encaminhado para HITL"
    );
    setText("res-resposta", res.resposta_sugerida);
    setText("res-intencao", res.intencao);
    setText("res-kb", res.kb_id || "—");
    setText("res-pii", String(res.pii_redigido_qtd));
    setText("res-hitl", res.requer_aprovacao_humana ? "Sim" : "Não");
    setText("res-motivo", res.motivo_decisao);
    setText("res-hash", auditEvent.contato_hash_sha256);
  }

  function setStatus(text, isError) {
    const status = el("sim-status");
    if (!status) {
      return;
    }
    status.textContent = text;
    status.className = isError ? "form-status is-error" : "form-status is-ok";
  }

  function runSimulation(telefone, mensagem, limiar) {
    try {
      const res = SIM.avaliarMensagemWhatsapp(mensagem, limiar);
      const nextSeq = state.nextDemoSeq;
      state.nextDemoSeq += 1;
      const auditEvent = SIM.createAuditEvent(telefone, res, nextSeq);
      state.demoEvents = SIM.saveDemoEvent(auditEvent);
      state.lastResult = res;
      renderSimulationResult(res, auditEvent);
      renderDashboard();
      setStatus(
        "Simulação registrada (" + auditEvent.event_id + ") · decisão: " + res.decisao + ".",
        false
      );
      return true;
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Erro ao simular mensagem.", true);
      return false;
    }
  }

  function bindEvents() {
    const form = el("sim-form");
    const phoneInput = el("sim-phone");
    const msgInput = el("sim-message");
    const thresholdInput = el("sim-threshold");
    const thresholdVal = el("sim-threshold-val");
    const filterSelect = el("filter-decisao");
    const clearBtn = el("btn-clear-demo");

    if (thresholdInput && thresholdVal) {
      thresholdInput.addEventListener("input", function () {
        const val = Number(thresholdInput.value);
        thresholdVal.textContent = Number.isFinite(val) ? val.toFixed(2) : "0.72";
      });
    }

    if (form && phoneInput && msgInput && thresholdInput) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        runSimulation(phoneInput.value, msgInput.value, Number(thresholdInput.value));
      });
    }

    document.querySelectorAll("[data-scenario]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-scenario");
        const sc = key && CFG.QUICK_SCENARIOS ? CFG.QUICK_SCENARIOS[key] : null;
        if (!sc || !phoneInput || !msgInput || !thresholdInput) {
          return;
        }
        phoneInput.value = sc.telefone;
        msgInput.value = sc.mensagem;
        runSimulation(sc.telefone, sc.mensagem, Number(thresholdInput.value));
      });
    });

    if (filterSelect) {
      filterSelect.addEventListener("change", function () {
        state.filterDecisao = filterSelect.value || "all";
        renderDashboard();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        SIM.clearDemoEvents();
        state.demoEvents = [];
        state.nextDemoSeq = 1;
        renderDashboard();
        setStatus("Eventos demo removidos. Painel restaurado para a base sintética (500).", false);
      });
    }
  }

  function init() {
    renderGuardrails();
    renderDashboard();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
