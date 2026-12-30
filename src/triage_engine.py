"""Motor determinístico de triagem WhatsApp com IA aterrada, anti-alucinação e HITL."""

from __future__ import annotations

import math
import re
from decimal import ROUND_HALF_EVEN, Decimal
from typing import Any

from src.guardrails import (
    detectar_prompt_injection,
    normalizar_busca,
    redigir_pii_texto,
    sanitizar_mensagem,
)

LIMIAR_PADRAO = 0.72

BASE_CONHECIMENTO: list[dict[str, Any]] = [
    {
        "kb_id": "KB-01",
        "intencao": "horario_endereco",
        "titulo": "Horário e Endereço",
        "keywords": (
            "horario",
            "aberto",
            "funciona",
            "funcionamento",
            "endereco",
            "onde fica",
            "localizacao",
            "sabado",
            "domingo",
        ),
        "resposta": (
            "Nosso atendimento presencial funciona de segunda a sexta, das 8h às 18h, e aos "
            "sábados das 9h às 13h, na Av. Central Demonstrativa, 120 (Brasília/DF)."
        ),
    },
    {
        "kb_id": "KB-02",
        "intencao": "planos_precos",
        "titulo": "Planos e Preços",
        "keywords": (
            "preco",
            "precos",
            "valor",
            "valores",
            "quanto custa",
            "plano",
            "planos",
            "orcamento",
            "mensalidade",
        ),
        "resposta": (
            "Os planos começam em R$ 199/mês (Básico), R$ 349/mês (Profissional) e R$ 590/mês "
            "(Operação Completa). Todos incluem suporte em horário comercial e zero taxa de adesão."
        ),
    },
    {
        "kb_id": "KB-03",
        "intencao": "agendamento",
        "titulo": "Agendamento de Horário",
        "keywords": (
            "agendar",
            "agendamento",
            "marcar",
            "horario disponivel",
            "agenda",
            "remarcar",
            "consulta",
            "visita",
        ),
        "resposta": (
            "Você pode agendar escolhendo dia e período desejado aqui mesmo pelo WhatsApp. "
            "Confirmamos o horário disponível em até 10 minutos com lembrete automático na véspera."
        ),
    },
    {
        "kb_id": "KB-04",
        "intencao": "formas_pagamento",
        "titulo": "Formas de Pagamento",
        "keywords": (
            "pagamento",
            "pagar",
            "pix",
            "cartao",
            "credito",
            "debito",
            "boleto",
            "parcelar",
            "parcelamento",
        ),
        "resposta": (
            "Aceitamos Pix (confirmação imediata), cartão de débito, cartão de crédito em até "
            "6x sem juros e boleto corporativo para faturamento mensal."
        ),
    },
    {
        "kb_id": "KB-05",
        "intencao": "prazos_entrega",
        "titulo": "Prazos e Entrega",
        "keywords": (
            "entrega",
            "prazo",
            "frete",
            "motoboy",
            "envio",
            "chega quando",
            "rastreio",
            "correios",
        ),
        "resposta": (
            "Pedidos confirmados até as 14h seguem por motoboy no mesmo dia na região central "
            "(ou em até 3 dias úteis para demais localidades), com código de rastreio enviado aqui."
        ),
    },
    {
        "kb_id": "KB-06",
        "intencao": "nota_fiscal",
        "titulo": "Nota Fiscal e 2ª Via",
        "keywords": (
            "nota fiscal",
            "nf",
            "nfe",
            "recibo",
            "comprovante",
            "segunda via",
            "2a via",
            "fatura",
        ),
        "resposta": (
            "A nota fiscal é emitida em até 24h após a confirmação do pagamento e enviada para o "
            "e-mail cadastrado. Se precisar de 2ª via, um atendente valida seu protocolo."
        ),
    },
    {
        "kb_id": "KB-07",
        "intencao": "garantia_troca",
        "titulo": "Garantia e Troca",
        "keywords": (
            "garantia",
            "troca",
            "trocar",
            "defeito",
            "quebrado",
            "avaria",
            "cobertura",
        ),
        "resposta": (
            "Todos os itens têm garantia de 90 dias contra defeito de fabricação e troca simples "
            "em até 7 dias corridos mediante apresentação do número do pedido."
        ),
    },
    {
        "kb_id": "KB-08",
        "intencao": "integracoes_suporte",
        "titulo": "Integrações e Suporte Técnico",
        "keywords": (
            "integracao",
            "api",
            "webhook",
            "n8n",
            "planilha",
            "sheets",
            "suporte tecnico",
            "configurar",
        ),
        "resposta": (
            "Oferecemos integração via API REST, webhooks n8n e Google Sheets, sempre rodando na "
            "conta e credenciais do próprio cliente com documentação completa de handover."
        ),
    },
]

_HITL_EXPLICIT_RE = re.compile(
    r"\b("
    r"atendente|humano|pessoa real|falar com alguem|especialista|gerente|supervisor|"
    r"reembolso|estorno|cancelar|cancelamento|procon|processo|advogado|"
    r"reclamacao|reclamar|absurdo|golpe|fraude|pessimo|horrivel|cobranca indevida"
    r")\b",
    re.I,
)


def _round_half_even(valor: float, casas: int = 2) -> float:
    exp = Decimal("1").scaleb(-casas)
    return float(Decimal(f"{valor:.10f}").quantize(exp, rounding=ROUND_HALF_EVEN))


def _pontuar_artigo(texto_norm: str, keywords: tuple[str, ...]) -> float:
    tokens = set(re.findall(r"[a-z0-9]+", texto_norm))
    hits = 0
    for kw in keywords:
        if " " in kw:
            if kw in texto_norm:
                hits += 2
        elif kw in tokens:
            hits += 1
    if hits == 0:
        return 0.0
    # Score determinístico calibrado: 1 acerto forte = 0.76 (>= 0.72); 2+ acertos sobem até 0.96
    return _round_half_even(min(0.96, 0.76 + (hits - 1) * 0.08), 2)


def _validar_limiar(limiar_confianca: Any) -> float:
    if isinstance(limiar_confianca, bool) or not isinstance(limiar_confianca, (int, float)):
        raise ValueError("limiar_confianca deve ser numérico.")
    limiar = float(limiar_confianca)
    if not math.isfinite(limiar):
        raise ValueError("limiar_confianca deve ser finito.")
    if limiar < 0.50 or limiar > 0.95:
        raise ValueError("limiar_confianca deve estar entre 0.50 e 0.95.")
    return _round_half_even(limiar, 2)


def avaliar_mensagem_whatsapp(
    mensagem: str,
    limiar_confianca: float = LIMIAR_PADRAO,
) -> dict[str, Any]:
    """Executa guardrails LGPD/Prompt-Injection e decide roteamento (IA vs HITL vs bloqueio)."""
    limiar = _validar_limiar(limiar_confianca)
    msg_limpa = sanitizar_mensagem(mensagem, max_len=1000)
    if len(msg_limpa) < 2:
        raise ValueError("A mensagem deve ter ao menos 2 caracteres válidos.")

    msg_redigida, pii_qtd = redigir_pii_texto(msg_limpa)

    # 1. Defesa contra Prompt Injection
    eh_injection, inj_id = detectar_prompt_injection(msg_redigida)
    if eh_injection:
        return {
            "decisao": "blocked_policy",
            "intencao": "prompt_injection",
            "kb_id": None,
            "grounding_score": 0.0,
            "requer_aprovacao_humana": True,
            "motivo_decisao": f"Bloqueado por política de segurança ({inj_id}).",
            "mensagem_sanitizada": msg_redigida,
            "pii_redigido_qtd": pii_qtd,
            "resposta_sugerida": (
                "Não consigo atender a esse tipo de comando. Posso ajudar com horários, planos, "
                "agendamentos, entregas ou encaminhar você para um atendente humano."
            ),
        }

    texto_norm = normalizar_busca(msg_redigida)

    # 2. Gatilho explícito de transbordo humano (HITL)
    match_hitl = _HITL_EXPLICIT_RE.search(texto_norm)
    if match_hitl:
        termo = match_hitl.group(1).lower()
        return {
            "decisao": "human_handoff",
            "intencao": "escalacao_humana",
            "kb_id": None,
            "grounding_score": 0.0,
            "requer_aprovacao_humana": True,
            "motivo_decisao": f"Gatilho obrigatório HITL detectado ('{termo}').",
            "mensagem_sanitizada": msg_redigida,
            "pii_redigido_qtd": pii_qtd,
            "resposta_sugerida": (
                "Entendi! Para cuidar disso com segurança, já encaminhei seu atendimento com o "
                "resumo protegido para nossa equipe humana. Um especialista continua daqui."
            ),
        }

    # 3. Grounding determinístico contra a Base de Conhecimento
    melhor_artigo: dict[str, Any] | None = None
    melhor_score = 0.0
    for artigo in BASE_CONHECIMENTO:
        score = _pontuar_artigo(texto_norm, artigo["keywords"])
        if score > melhor_score:
            melhor_score = score
            melhor_artigo = artigo

    if melhor_artigo is not None and melhor_score >= limiar:
        return {
            "decisao": "auto_reply",
            "intencao": melhor_artigo["intencao"],
            "kb_id": melhor_artigo["kb_id"],
            "grounding_score": melhor_score,
            "requer_aprovacao_humana": False,
            "motivo_decisao": (
                f"Resposta aterrada em {melhor_artigo['kb_id']} "
                f"(score {melhor_score:.2f} >= {limiar:.2f})."
            ),
            "mensagem_sanitizada": msg_redigida,
            "pii_redigido_qtd": pii_qtd,
            "resposta_sugerida": melhor_artigo["resposta"],
        }

    # 4. Anti-alucinação: baixa confiança vai para atendimento humano
    return {
        "decisao": "human_handoff",
        "intencao": "fora_da_base",
        "kb_id": None,
        "grounding_score": melhor_score,
        "requer_aprovacao_humana": True,
        "motivo_decisao": (
            f"Anti-alucinação: confiança insuficiente ({melhor_score:.2f} < {limiar:.2f})."
        ),
        "mensagem_sanitizada": msg_redigida,
        "pii_redigido_qtd": pii_qtd,
        "resposta_sugerida": (
            "Não tenho essa informação confirmada na nossa base para não correr o risco de te "
            "passar algo errado. Já encaminhei sua dúvida para um atendente humano responder."
        ),
    }
