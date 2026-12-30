"""Testes da Fase 4: capa PNG 1280x769, og:image/Twitter Card e guia de handover (sem PIL)."""

from __future__ import annotations

import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COVER_PNG = ROOT / "outputs" / "capa_atende_ia_1280x769.png"
OG_PNG = ROOT / "site" / "assets" / "img" / "og-atende-ia.png"
INDEX_HTML = ROOT / "site" / "index.html"
GUIDE_MD = ROOT / "docs" / "F4_GUIA_PROMPTS_E_HANDOVER.md"
GEN_COVER_PY = ROOT / "src" / "generate_cover.py"


def _read_png_ihdr(path: Path) -> tuple[int, int, int, int]:
    data = path.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"Assinatura PNG inválida em {path.name}"
    assert data[12:16] == b"IHDR", f"Chunk IHDR ausente em {path.name}"
    width, height, bit_depth, color_type = struct.unpack(">IIBB", data[16:26])
    return width, height, bit_depth, color_type


def test_capa_e_og_image_png_1280x769_rgb_identicos() -> None:
    assert COVER_PNG.exists(), "outputs/capa_atende_ia_1280x769.png ausente"
    assert OG_PNG.exists(), "site/assets/img/og-atende-ia.png ausente"

    cover_bytes = COVER_PNG.read_bytes()
    og_bytes = OG_PNG.read_bytes()
    assert cover_bytes == og_bytes, "og-atende-ia.png diverge da capa em outputs/"
    assert len(cover_bytes) > 20_000, "Capa PNG suspeitamente pequena"

    width, height, bit_depth, color_type = _read_png_ihdr(COVER_PNG)
    assert (width, height) == (1280, 769)
    assert bit_depth == 8
    assert color_type == 2  # RGB

    gen_src = GEN_COVER_PY.read_text(encoding="utf-8")
    assert "gerar_resumo_sla" in gen_src


def test_index_html_open_graph_e_twitter_card() -> None:
    html_txt = INDEX_HTML.read_text(encoding="utf-8")
    for marker in (
        'property="og:type" content="website"',
        'property="og:title"',
        'property="og:description"',
        'property="og:image" content="assets/img/og-atende-ia.png"',
        'property="og:image:width" content="1280"',
        'property="og:image:height" content="769"',
        'name="twitter:card" content="summary_large_image"',
        'name="twitter:title"',
        'name="twitter:description"',
        'name="twitter:image" content="assets/img/og-atende-ia.png"',
    ):
        assert marker in html_txt, f"Meta tag ausente em index.html: {marker}"

    # CSP permanece estrita
    assert "default-src 'self'" in html_txt
    assert "img-src 'self' data:" in html_txt


def test_guia_prompts_e_handover_sem_lockin() -> None:
    assert GUIDE_MD.exists(), "docs/F4_GUIA_PROMPTS_E_HANDOVER.md ausente"
    txt = GUIDE_MD.read_text(encoding="utf-8")
    for marker in (
        "System Prompt",
        "LLM_CONFIDENCE_THRESHOLD",
        "PRIVACY_SALT",
        "PropertiesService",
        "zero lock-in",
        "BASE_CONHECIMENTO",
        "templateCredsSetupCompleted",
        "AI-01",
        "AI-02",
        "AI-03",
        "AI-04",
        "AI-05",
        "AI-06",
        "AI-07",
    ):
        assert marker.lower() in txt.lower(), f"Termo ausente no guia F4: {marker}"
