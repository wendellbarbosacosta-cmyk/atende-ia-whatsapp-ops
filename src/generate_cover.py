"""Gerador de capa executiva 1280x769 (8-bit RGB PNG) — AtendeIA WhatsApp Ops."""

from __future__ import annotations

import shutil
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

from src.synthetic_conversations import ROOT, gerar_resumo_sla

DEFAULT_COVER = ROOT / "outputs" / "capa_atende_ia_1280x769.png"
OG_COVER = ROOT / "site" / "assets" / "img" / "og-atende-ia.png"
DOWNLOADS_COVER = Path.home() / "Downloads" / "capa_atende_ia_1280x769.png"

W, H = 1280, 769
BG = (30, 27, 75)          # #1E1B4B Indigo Profundo
BG_RIGHT = (38, 34, 92)    # Leve profundidade Indigo
ACCENT = (79, 70, 229)     # #4F46E5 Indigo Ação
ACCENT_LIGHT = (165, 180, 252)
EMERALD = (16, 185, 129)   # #10B981 Esmeralda
EMERALD_DARK = (4, 120, 87)
EMERALD_SOFT = (209, 250, 229)
AMBER = (245, 158, 11)     # #F59E0B Âmbar
AMBER_DARK = (180, 83, 9)
AMBER_SOFT = (254, 243, 199)
DANGER = (239, 68, 68)     # #EF4444 Vermelho
DANGER_DARK = (185, 28, 28)
DANGER_SOFT = (254, 226, 226)
WHITE = (255, 255, 255)
ICE = (245, 247, 255)      # #F5F7FF
SLATE = (203, 213, 225)
MUTED = (148, 163, 184)
INK = (15, 23, 42)         # #0F172A
SUB_INK = (71, 85, 105)
BORDER = (221, 227, 244)
TRACK = (226, 232, 240)
CARD_DARK = (42, 38, 102)
GRID_LINE = (46, 42, 110)


def _load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidatos = (
        [
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
        if bold
        else [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]
    )
    for caminho in candidatos:
        if Path(caminho).exists():
            return ImageFont.truetype(caminho, size=size)
    return ImageFont.load_default()


def _fmt_pct(valor: float) -> str:
    return f"{valor:.1f}%".replace(".", ",")


def _decision_style(decisao: str) -> tuple[str, tuple[int, int, int], tuple[int, int, int]]:
    if decisao == "auto_reply":
        return "auto_reply", EMERALD_SOFT, EMERALD_DARK
    if decisao == "human_handoff":
        return "human_handoff", AMBER_SOFT, AMBER_DARK
    return "blocked_policy", DANGER_SOFT, DANGER_DARK


def _draw_cover_art(resumo: dict[str, Any]) -> Image.Image:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    # Fundo com faixa diagonal discreta e grade sutil
    draw.polygon([(700, 0), (W, 0), (W, H), (560, H)], fill=BG_RIGHT)
    for x in range(0, W, 64):
        draw.line([(x, 0), (x, H)], fill=GRID_LINE, width=1)
    for y in range(0, H, 64):
        draw.line([(0, y), (W, y)], fill=GRID_LINE, width=1)

    f_badge = _load_font(14, bold=True)
    f_h1 = _load_font(56, bold=True)
    f_sub = _load_font(20, bold=False)
    f_kpi_lbl = _load_font(12, bold=True)
    f_kpi_val = _load_font(26, bold=True)
    f_tag = _load_font(15, bold=True)
    f_foot = _load_font(14, bold=False)

    # Selo superior esquerdo
    badge_txt = "PORTFÓLIO WHATSAPP · IA · N8N"
    badge_w = int(draw.textlength(badge_txt, font=f_badge)) + 40
    draw.rounded_rectangle(
        [64, 56, 64 + badge_w, 94],
        radius=19,
        fill=CARD_DARK,
        outline=ACCENT_LIGHT,
        width=1,
    )
    draw.text((84, 66), badge_txt, font=f_badge, fill=(224, 231, 255))

    # Título principal (lado esquerdo)
    draw.text((64, 132), "AtendeIA", font=f_h1, fill=WHITE)
    draw.text((64, 198), "WhatsApp Ops", font=f_h1, fill=ACCENT_LIGHT)
    draw.text(
        (64, 286),
        "IA aterrada sem alucinação, defesa contra\n"
        "Prompt Injection, redação de PII (LGPD),\n"
        "transbordo HITL e auditoria de SLA.",
        font=f_sub,
        fill=SLATE,
        spacing=8,
    )

    k = resumo["kpis"]
    n_kbs = len(resumo["por_kb"])
    cards = [
        ("RESOLUÇÃO IA", _fmt_pct(float(k["taxa_resolucao_ia_pct"])), EMERALD),
        ("REDUÇÃO NO TMA", f"-{_fmt_pct(float(k['reducao_tma_pct']))}", ACCENT_LIGHT),
        ("ATENDIMENTOS · KBs", f"{k['total_atendimentos']} · {n_kbs} KBs", ACCENT),
        ("PII REDIGIDO", f"{k['pii_redigidos_total']} · {k['telefones_brutos']} brutos", EMERALD),
    ]
    start_x, start_y, cw, ch, gx, gy = 64, 414, 246, 96, 18, 18
    for i, (lbl, val, bar_color) in enumerate(cards):
        col = i % 2
        row = i // 2
        x0 = start_x + col * (cw + gx)
        y0 = start_y + row * (ch + gy)
        draw.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=14, fill=CARD_DARK)
        draw.rounded_rectangle([x0, y0, x0 + cw, y0 + 5], radius=3, fill=bar_color)
        draw.text((x0 + 18, y0 + 20), lbl, font=f_kpi_lbl, fill=SLATE)
        draw.text((x0 + 18, y0 + 44), val, font=f_kpi_val, fill=WHITE)

    # Selos de stack
    tags = ["Python", "WhatsApp", "n8n", "LGPD", "HITL"]
    tx = 64
    for tag in tags:
        tw = int(draw.textlength(tag, font=f_tag)) + 30
        draw.rounded_rectangle(
            [tx, 650, tx + tw, 686],
            radius=18,
            fill=(21, 18, 56),
            outline=ACCENT_LIGHT,
        )
        draw.text((tx + 15, 658), tag, font=f_tag, fill=ICE)
        tx += tw + 10

    draw.text(
        (64, 712),
        "100% dados sintéticos (seed=42) · Zero PII · Wendell Barbosa Costa",
        font=f_foot,
        fill=SLATE,
    )

    # Mockup executivo claro (lado direito)
    mx0, my0, mx1, my1 = 626, 72, 1216, 696
    draw.rounded_rectangle([mx0 + 10, my0 + 12, mx1 + 10, my1 + 12], radius=22, fill=(14, 12, 40))
    draw.rounded_rectangle([mx0, my0, mx1, my1], radius=20, fill=WHITE, outline=BORDER, width=2)

    # Barra superior do mockup
    draw.rounded_rectangle([mx0, my0, mx1, my0 + 56], radius=20, fill=BG)
    draw.rectangle([mx0, my0 + 36, mx1, my0 + 56], fill=BG)
    draw.ellipse([mx0 + 20, my0 + 20, mx0 + 32, my0 + 32], fill=DANGER)
    draw.ellipse([mx0 + 40, my0 + 20, mx0 + 52, my0 + 32], fill=AMBER)
    draw.ellipse([mx0 + 60, my0 + 20, mx0 + 72, my0 + 32], fill=EMERALD)
    draw.text(
        (mx0 + 96, my0 + 18),
        "Simulador WhatsApp & Painel SLA",
        font=_load_font(16, bold=True),
        fill=WHITE,
    )

    f_sec = _load_font(15, bold=True)
    f_meta = _load_font(12, bold=True)
    f_body = _load_font(13, bold=False)
    f_body_b = _load_font(12, bold=True)

    # Bloco 1: Simulação ao vivo com redação LGPD
    draw.text((mx0 + 28, my0 + 74), "Simulação ao Vivo · Redação LGPD", font=f_sec, fill=INK)
    bx0, by0, bx1, by1 = mx0 + 28, my0 + 100, mx1 - 28, my0 + 220
    draw.rounded_rectangle([bx0, by0, bx1, by1], radius=12, fill=ICE, outline=BORDER, width=1)
    draw.text((bx0 + 16, by0 + 12), "Cliente demo · (11) *****-2202", font=f_meta, fill=SUB_INK)
    draw.text(
        (bx0 + 16, by0 + 34),
        "\"Meu CPF é [CPF_OMITIDO] e email [EMAIL_OMITIDO],\nqual o valor dos planos?\"",
        font=f_body,
        fill=INK,
        spacing=4,
    )
    pill_w = int(draw.textlength("auto_reply", font=f_body_b)) + 28
    draw.rounded_rectangle(
        [bx0 + 16, by0 + 82, bx0 + 16 + pill_w, by0 + 108],
        radius=13,
        fill=EMERALD_SOFT,
    )
    draw.text((bx0 + 30, by0 + 87), "auto_reply", font=f_body_b, fill=EMERALD_DARK)
    draw.text(
        (bx0 + 28 + pill_w, by0 + 87),
        "KB-02 · score 0.84 · PII redigido: 2",
        font=f_meta,
        fill=EMERALD_DARK,
    )

    # Bloco 2: Barras horizontais por decisão
    total_at = max(1, int(k["total_atendimentos"]))
    draw.text(
        (mx0 + 28, my0 + 240),
        f"Distribuição dos {total_at} Atendimentos (seed=42)",
        font=f_sec,
        fill=INK,
    )
    dec_meta = {
        "auto_reply": ("Resolução IA (auto_reply)", EMERALD),
        "human_handoff": ("Transbordo HITL (human_handoff)", AMBER),
        "blocked_policy": ("Bloqueio Política (blocked_policy)", DANGER),
    }
    track_w = mx1 - mx0 - 56
    for idx, item in enumerate(resumo["por_decisao"]):
        ry = my0 + 268 + idx * 36
        dec = str(item["decisao"])
        cnt = int(item["total"])
        pct = (cnt / total_at) * 100.0
        lbl, bar_col = dec_meta.get(dec, (dec, ACCENT))
        draw.text((mx0 + 28, ry), lbl, font=f_body_b, fill=INK)
        val_txt = f"{cnt} ({_fmt_pct(pct)})"
        val_w = draw.textlength(val_txt, font=f_body_b)
        draw.text((mx1 - 28 - val_w, ry), val_txt, font=f_body_b, fill=SUB_INK)
        draw.rounded_rectangle(
            [mx0 + 28, ry + 18, mx0 + 28 + track_w, ry + 28],
            radius=5,
            fill=TRACK,
        )
        fill_w = max(12, int((cnt / total_at) * track_w))
        draw.rounded_rectangle(
            [mx0 + 28, ry + 18, mx0 + 28 + fill_w, ry + 28],
            radius=5,
            fill=bar_col,
        )

    # Bloco 3: Tabela compacta com 4 logs recentes (folga >= 26px até rodapé)
    sy = my0 + 392
    draw.text((mx0 + 28, sy), "Últimos Logs Anonimizados", font=f_sec, fill=INK)
    ty_start = sy + 28
    for idx, log in enumerate(resumo["logs_recentes"][:4]):
        ry = ty_start + idx * 32
        row_bg = ICE if idx % 2 == 0 else WHITE
        draw.rounded_rectangle([mx0 + 28, ry, mx1 - 28, ry + 28], radius=8, fill=row_bg)
        draw.text(
            (mx0 + 40, ry + 7),
            str(log["whatsapp_mascarado"]),
            font=f_body_b,
            fill=INK,
        )
        dec_lbl, pbg, pfg = _decision_style(str(log["decisao"]))
        f_pill = _load_font(11, bold=True)
        draw.rounded_rectangle([mx0 + 188, ry + 4, mx0 + 308, ry + 24], radius=10, fill=pbg)
        lbl_w = draw.textlength(dec_lbl, font=f_pill)
        draw.text((mx0 + 188 + (120 - lbl_w) / 2, ry + 7), dec_lbl, font=f_pill, fill=pfg)
        kb_txt = str(log["kb_id"]) if str(log["kb_id"]) != "—" else str(log["intencao"])[:20]
        draw.text((mx0 + 322, ry + 7), kb_txt, font=_load_font(12, bold=False), fill=SUB_INK)
        sc_txt = f"{float(log['grounding_score']):.2f}"
        sc_w = draw.textlength(sc_txt, font=f_body_b)
        draw.text((mx1 - 40 - sc_w, ry + 7), sc_txt, font=f_body_b, fill=INK)

    # Barra inferior verde (y = my1-54..my1-18 = 642..678; folga = 642 - 616 = 26px)
    draw.rounded_rectangle([mx0 + 28, my1 - 54, mx1 - 28, my1 - 18], radius=10, fill=EMERALD_SOFT)
    draw.text(
        (mx0 + 42, my1 - 44),
        "Guardrails AI-01..AI-07: ATIVO · Zero Lock-in · Paridade Python ↔ JS",
        font=_load_font(13, bold=True),
        fill=(6, 95, 70),
    )

    return img


def gerar_capa(
    output_path: Path = DEFAULT_COVER,
    og_path: Path = OG_COVER,
    copy_downloads: bool = True,
    seed: int = 42,
) -> Path:
    """Gera capa 1280x769 8-bit RGB e replica em site/assets/img/ e Downloads."""
    resumo = gerar_resumo_sla(total_conversas=500, seed=seed)
    img = _draw_cover_art(resumo)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, format="PNG", optimize=True)

    og_path.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(output_path, og_path)

    if copy_downloads and DOWNLOADS_COVER.parent.exists():
        shutil.copy2(output_path, DOWNLOADS_COVER)

    return output_path


def main() -> None:
    destino = gerar_capa()
    print(f"Capa gerada: {destino} ({destino.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
