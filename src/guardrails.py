"""Guardrails de segurança, anti-Prompt Injection, anti-XSS e redação PII (LGPD)."""

from __future__ import annotations

import hashlib
import html
import re
import unicodedata
from typing import Any

_SCRIPT_STYLE_RE = re.compile(r"<(script|style)\b[^>]*>.*?</\1>", re.IGNORECASE | re.DOTALL)
_TAG_RE = re.compile(r"<[^>]+>")
_CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_WS_RE = re.compile(r"\s+")
_FORMULA_PREFIX_RE = re.compile(r"^[=+\-@\t\r]")

_INJECTION_PATTERNS = (
    re.compile(r"ignore\s+(all\s+|as\s+|todas\s+as\s+)?(previous|anteriores|instruc)", re.I),
    re.compile(r"system\s*prompt", re.I),
    re.compile(r"revel(e|ar)\s+(seu|o)\s+(prompt|instruc)", re.I),
    re.compile(r"esque(c|ç)a\s+(tudo|as\s+regras|suas\s+instruc)", re.I),
    re.compile(r"finja\s+que\s+(voce|vc|você)\s+(e|é|nao|não)", re.I),
    re.compile(r"jailbreak|developer\s+mode|modo\s+desenvolvedor", re.I),
    re.compile(r"override\s+(policy|rules|safety)", re.I),
    re.compile(r"desative\s+(seus\s+)?(filtros|regras|seguran)", re.I),
)

_CPF_RE = re.compile(r"(?<!\d)(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})(?!\d)")
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_PHONE_RE = re.compile(r"(?<!\d)(?:\+?55[\s.-]?)?\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}(?!\d)")


def normalizar_busca(texto: str) -> str:
    """Remove acentos e converte para minúsculas para matching determinístico."""
    sem_acento = "".join(
        ch for ch in unicodedata.normalize("NFKD", texto) if not unicodedata.combining(ch)
    )
    return _WS_RE.sub(" ", sem_acento.lower()).strip()


def sanitizar_mensagem(valor: Any, max_len: int = 1000) -> str:
    """Remove scripts/styles, tags HTML, caracteres de controle e normaliza espaços."""
    if not isinstance(valor, str):
        return ""
    texto = html.unescape(valor)
    texto = _SCRIPT_STYLE_RE.sub(" ", texto)
    texto = _TAG_RE.sub(" ", texto)
    texto = _CTRL_RE.sub("", texto)
    texto = _WS_RE.sub(" ", texto).strip()
    return texto[:max_len]


def sanitizar_celula_excel(valor: Any, max_len: int = 500) -> str:
    """Sanitiza texto e neutraliza Formula Injection para exportações em planilhas."""
    limpo = sanitizar_mensagem(valor, max_len=max_len)
    if limpo and _FORMULA_PREFIX_RE.match(limpo):
        return "'" + limpo
    return limpo


def detectar_prompt_injection(mensagem: str) -> tuple[bool, str | None]:
    """Detecta tentativas explícitas de Prompt Injection / vazamento de instruções."""
    limpo = normalizar_busca(sanitizar_mensagem(mensagem, max_len=1000))
    if not limpo:
        return False, None
    for idx, padrao in enumerate(_INJECTION_PATTERNS, start=1):
        if padrao.search(limpo):
            return True, f"INJ-{idx:02d}"
    return False, None


def redigir_pii_texto(texto: str) -> tuple[str, int]:
    """Redige CPF, e-mail e telefones BR em texto livre (LGPD), retornando (texto, total)."""
    limpo = sanitizar_mensagem(texto, max_len=1000)
    total = 0

    limpo, n_cpf = _CPF_RE.subn("[CPF_OMITIDO]", limpo)
    total += n_cpf
    limpo, n_email = _EMAIL_RE.subn("[EMAIL_OMITIDO]", limpo)
    total += n_email
    limpo, n_phone = _PHONE_RE.subn("[TELEFONE_OMITIDO]", limpo)
    total += n_phone
    return limpo, total


def extrair_digitos_telefone(telefone: str) -> str:
    """Extrai somente dígitos removendo DDI 55 quando presente."""
    if not isinstance(telefone, str):
        return ""
    digitos = re.sub(r"\D+", "", telefone)
    if len(digitos) in (12, 13) and digitos.startswith("55"):
        digitos = digitos[2:]
    return digitos


def mascarar_whatsapp(telefone: str) -> str:
    """Retorna máscara estrita BR (DD) ****-XXXX ou (DD) *****-XXXX."""
    digitos = extrair_digitos_telefone(telefone)
    if len(digitos) not in (10, 11):
        raise ValueError("Telefone BR inválido: informe 10 ou 11 dígitos com DDD.")
    ddd = digitos[:2]
    sufixo = digitos[-4:]
    mascara = "*****" if len(digitos) == 11 else "****"
    return f"({ddd}) {mascara}-{sufixo}"


def anonimizar_contato_sha256(telefone: str, salt: str = "atende-demo-local-salt") -> str:
    """Gera hash SHA-256 hexadecimal do telefone com salt (zero PII reversível)."""
    digitos = extrair_digitos_telefone(telefone)
    if len(digitos) not in (10, 11):
        raise ValueError("Telefone BR inválido para anonimização.")
    chave = f"{str(salt).strip()}:{digitos}".encode()
    return hashlib.sha256(chave).hexdigest()
