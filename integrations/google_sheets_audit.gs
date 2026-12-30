/**
 * Google Apps Script — Auditoria AtendeIA WhatsApp Ops (zero credenciais no código)
 * Configure em Project Settings -> Script Properties:
 *   SPREADSHEET_ID  (obrigatório)
 *   SHEET_NAME      (opcional, padrão: "Audit_AtendeIA")
 *   PRIVACY_SALT    (obrigatório em produção para rehash SHA-256 server-side)
 *   WEBHOOK_TOKEN   (opcional, recomendado para autenticar chamadas ao Web App)
 */

var DECISOES_VALIDAS = {
  auto_reply: true,
  human_handoff: true,
  blocked_policy: true
};

var MASK_RE = /^\(\d{2}\) \*{4,5}-\d{4}$/;
var HASH_RE = /^[a-f0-9]{64}$/;
var CPF_RE = /(?<!\d)(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})(?!\d)/g;
var EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
var PHONE_RE = /(?<!\d)(?:\+?55[\s.-]?)?\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}(?!\d)/g;

function respostaJson(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function sanitizarCelula(valor, maxLen) {
  var limite = maxLen || 500;
  var limpo = String(valor === null || valor === undefined ? "" : valor)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limite);
  if (/^[=+\-@\t\r]/.test(limpo)) {
    return "'" + limpo;
  }
  return limpo;
}

function redigirPii(texto) {
  var total = 0;
  var saida = String(texto || "");
  saida = saida.replace(CPF_RE, function () {
    total += 1;
    return "[CPF_OMITIDO]";
  });
  saida = saida.replace(EMAIL_RE, function () {
    total += 1;
    return "[EMAIL_OMITIDO]";
  });
  saida = saida.replace(PHONE_RE, function () {
    total += 1;
    return "[TELEFONE_OMITIDO]";
  });
  return { texto: saida, total: total };
}

function sha256Hex(texto) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    texto,
    Utilities.Charset.UTF_8
  );
  return digest
    .map(function (b) {
      var v = b < 0 ? b + 256 : b;
      return ("0" + v.toString(16)).slice(-2);
    })
    .join("");
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    return respostaJson({ ok: false, error: "Servidor ocupado. Tente novamente." });
  }
  try {
    var props = PropertiesService.getScriptProperties();
    var spreadsheetId = props.getProperty("SPREADSHEET_ID") || "";
    var sheetName = props.getProperty("SHEET_NAME") || "Audit_AtendeIA";
    var salt = String(props.getProperty("PRIVACY_SALT") || "").trim();
    var expectedToken = String(props.getProperty("WEBHOOK_TOKEN") || "").trim();
    if (!spreadsheetId) {
      return respostaJson({ ok: false, error: "SPREADSHEET_ID não configurado." });
    }

    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (expectedToken && String(body.webhook_token || "").trim() !== expectedToken) {
      return respostaJson({ ok: false, error: "Token inválido." });
    }

    var mask = sanitizarCelula(body.whatsapp_mascarado, 30);
    var clientHash = typeof body.contato_hash_sha256 === "string"
      ? body.contato_hash_sha256.trim().toLowerCase()
      : "";
    var decisao = sanitizarCelula(body.decisao, 30);
    var msgBruta = typeof body.mensagem_sanitizada === "string"
      ? sanitizarCelula(body.mensagem_sanitizada, 500)
      : "";

    if (!MASK_RE.test(mask)) {
      return respostaJson({ ok: false, error: "whatsapp_mascarado inválido (sem PII bruto)." });
    }
    if (!HASH_RE.test(clientHash)) {
      return respostaJson({ ok: false, error: "contato_hash_sha256 inválido." });
    }
    if (!DECISOES_VALIDAS[decisao]) {
      return respostaJson({ ok: false, error: "decisao inválida." });
    }
    if (msgBruta.length < 2) {
      return respostaJson({ ok: false, error: "mensagem_sanitizada obrigatória." });
    }

    var piiRed = redigirPii(msgBruta);
    var msg = sanitizarCelula(piiRed.texto, 500);
    var hashFinal = salt ? sha256Hex(salt + ":" + clientHash) : clientHash;

    var score = (
      typeof body.grounding_score === "number" &&
      isFinite(body.grounding_score) &&
      body.grounding_score >= 0 &&
      body.grounding_score <= 1
    ) ? Number(body.grounding_score.toFixed(2)) : 0;

    var piiInput = (
      typeof body.pii_redigido_qtd === "number" &&
      isFinite(body.pii_redigido_qtd) &&
      body.pii_redigido_qtd >= 0
    ) ? Math.floor(body.pii_redigido_qtd) : 0;
    var piiQtd = piiInput + piiRed.total;

    var eventId = sanitizarCelula(body.event_id || "AUD-" + Date.now(), 40);

    var ss = SpreadsheetApp.openById(spreadsheetId);
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      return respostaJson({ ok: false, error: "Aba não encontrada: " + sheetName });
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "event_id",
        "timestamp_iso",
        "whatsapp_mascarado",
        "contato_hash_sha256",
        "decisao",
        "intencao",
        "kb_id",
        "grounding_score",
        "pii_redigido_qtd",
        "requer_aprovacao_humana",
        "mensagem_sanitizada",
        "modo_envio"
      ]);
    }

    sheet.appendRow([
      eventId,
      sanitizarCelula(body.timestamp_iso || new Date().toISOString(), 40),
      mask,
      hashFinal,
      decisao,
      sanitizarCelula(body.intencao || "indefinida", 40),
      decisao === "auto_reply" ? sanitizarCelula(body.kb_id || "", 16) : "",
      score,
      piiQtd,
      decisao !== "auto_reply",
      msg,
      "webhook_ok"
    ]);

    return respostaJson({ ok: true, event_id: eventId, decisao: decisao });
  } catch (err) {
    return respostaJson({ ok: false, error: "Erro ao processar registro." });
  } finally {
    lock.releaseLock();
  }
}
