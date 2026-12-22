#!/usr/bin/env python3
"""
Shijiazhuang Metro — Infinite Warm Paper Canvas Starter Renderer
Author:  Zhaoxiong Ding (just Ding · https://zxding.com)
License: Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)
         https://creativecommons.org/licenses/by-nc/4.0/

Free for personal, educational, and non-commercial use with attribution to
Zhaoxiong Ding (zxding.com). Commercial use requires written permission
(zhaoxiongding@gmail.com).

Quick test:
    pip install pillow numpy
    python3 metro_canvas.py --demo
"""

import argparse
import math
from pathlib import Path
from typing import List, Optional, Sequence, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Shijiazhuang Metro Tokens (1080x1920, 60fps Vertical Infinite Canvas)
# ---------------------------------------------------------------------------
W, H = 1080, 1920
FPS = 60

PAPER_RGB = (239, 233, 220)         # #EFE9DC Warm Paper
PAPER_ALT_RGB = (229, 222, 201)     # #E5DEC9 Warm Paper Plane
INK_RGB = (22, 21, 18)              # #161512 Ink
INK_RGBA = INK_RGB + (255,)
WHITE_RGBA = (252, 250, 246, 255)   # #FCFAF6 Crisp White
ACCENT_RGB = (194, 38, 30)          # #C2261E Editorial Vermilion
ACCENT_LIGHT_RGB = (232, 158, 150)  # #E89E96 Light Vermilion Sweep
SUB_ACTIVE_RGBA = (255, 225, 53, 255)  # #FFE135 Active Subtitle Highlight

HDR_Y0, HDR_Y1 = 200, 330


def load_font(candidates: Sequence[str], size: int, index: int = 0) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if path and Path(path).exists():
            try:
                return ImageFont.truetype(path, size, index=index)
            except OSError:
                continue
    return ImageFont.load_default()


def ease_out_cubic(x: float) -> float:
    x = min(1.0, max(0.0, x))
    return 1.0 - (1.0 - x) ** 3


def spring_pop_down(elapsed: float, dur: float = 0.14) -> Tuple[float, float, float]:
    """Return (y_offset_px, scale, alpha) for Metro spring pop-down beats."""
    if elapsed <= 0.0:
        return -26.0, 1.08, 0.0
    if elapsed >= dur:
        return 0.0, 1.0, 1.0
    u = elapsed / dur
    y = -24.0 * math.exp(-5.8 * u) * math.cos(u * math.pi * 1.4)
    s = 1.0 + 0.08 * math.exp(-6.0 * u) * math.cos(u * math.pi * 1.3)
    return y, s, min(1.0, u / 0.25)


# ---------------------------------------------------------------------------
# Layer 1: Warm Paper Canvas + Oversized Low-Contrast Display Words
# ---------------------------------------------------------------------------
def make_warm_paper_canvas(width: int = W, height: int = H) -> Image.Image:
    return Image.new("RGBA", (width, height), PAPER_RGB + (255,))


def draw_bg_word(
    canvas: Image.Image,
    text: str,
    font_display: ImageFont.FreeTypeFont,
    x: int = 44,
    y: int = 336,
    elapsed: float = 1.0,
    alpha: float = 0.09,
) -> None:
    """Draw oversized Layer 1 background display word with crisp spring settle."""
    y_off, _, a_mult = spring_pop_down(elapsed, dur=0.18)
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    a = int(255 * alpha * a_mult)
    d.text((x, round(y + y_off)), text.upper(), font=font_display, fill=INK_RGB + (a,))
    canvas.alpha_composite(layer)


# ---------------------------------------------------------------------------
# Layer 2 Helper: 3D Homography Projection (for Exploded Layer Breakdowns)
# ---------------------------------------------------------------------------
def perspective_coeffs(
    src_pts: Sequence[Tuple[float, float]],
    dst_pts: Sequence[Tuple[float, float]],
) -> List[float]:
    matrix, rhs = [], []
    for (X, Y), (x, y) in zip(src_pts, dst_pts):
        matrix.append([x, y, 1, 0, 0, 0, -X * x, -X * y])
        matrix.append([0, 0, 0, x, y, 1, -Y * x, -Y * y])
        rhs.extend([X, Y])
    return np.linalg.solve(
        np.array(matrix, dtype=np.float64),
        np.array(rhs, dtype=np.float64),
    ).tolist()


def project_plane(
    img: Image.Image,
    dst_quad: Sequence[Tuple[float, float]],
    out_size: Tuple[int, int] = (W, H),
) -> Image.Image:
    sw, sh = img.size
    src_quad = [(0, 0), (sw, 0), (sw, sh), (0, sh)]
    coeffs = perspective_coeffs(src_quad, dst_quad)
    return img.transform(out_size, Image.Transform.PERSPECTIVE, coeffs, resample=Image.Resampling.BICUBIC)


# ---------------------------------------------------------------------------
# Layer 3: Bilingual WP7 Metro Semantic Timeline + Per-Pixel Auto-Inversion
# ---------------------------------------------------------------------------
def draw_metro_header(
    canvas: Image.Image,
    tabs: Sequence[Tuple[str, str]],
    active_idx: int,
    fill_frac: float,
    font_zh: ImageFont.FreeTypeFont,
    font_en: ImageFont.FreeTypeFont,
    pan_x: int = 0,
    y0: int = HDR_Y0,
    y1: int = HDR_Y1,
) -> Tuple[int, int]:
    """
    Draw the top bilingual WP7 Metro word-progress bar with Windows-pointer
    per-pixel luminance inversion over dark Layer 1+2 graphics.
    """
    cw = canvas.size[0]
    sh = y1 - y0
    mask_inactive = Image.new("L", (cw, sh), 0)
    mask_active = Image.new("L", (cw, sh), 0)
    di = ImageDraw.Draw(mask_inactive)
    da = ImageDraw.Draw(mask_active)

    tx = 58 + pan_x
    ax, aw = 0, 0
    for i, (zh_word, en_word) in enumerate(tabs):
        wz = int(di.textlength(zh_word, font=font_zh)) if zh_word else 0
        we = int(di.textlength(en_word, font=font_en)) if en_word else 0
        gap = 12 if (zh_word and en_word) else 0
        tot = wz + gap + we
        target = da if i == active_idx else di
        if zh_word:
            target.text((tx, 22), zh_word, font=font_zh, fill=255)
        if en_word:
            target.text((tx + wz + gap, 18), en_word, font=font_en, fill=255)
        if i == active_idx:
            ax, aw = tx, tot
        tx += tot + 52

    strip = np.array(canvas.crop((0, y0, cw, y1)), dtype=np.float32)
    lum = 0.299 * strip[..., 0] + 0.587 * strip[..., 1] + 0.114 * strip[..., 2]
    dark = np.clip((145.0 - lum) / 72.0, 0.0, 1.0)[..., None]

    out = strip[..., :3].copy()

    # Inactive chapters (~28% ink on warm paper, lifting to warm-white over dark graphics)
    a_in = (np.array(mask_inactive, dtype=np.float32) / 255.0)[..., None]
    in_rgb = (1.0 - dark) * np.array(INK_RGB, np.float32) + dark * np.array([248.0, 244.0, 236.0], np.float32)
    in_alpha = a_in * ((1.0 - dark) * 0.28 + dark * 0.68)
    out = out * (1.0 - in_alpha) + in_rgb * in_alpha

    # Active chapter: word-as-a-progress-bar sweep (light vermilion -> deep vermilion)
    a_act = (np.array(mask_active, dtype=np.float32) / 255.0)[..., None]
    split_x = ax + round(aw * min(1.0, max(0.0, fill_frac)))
    filled = (np.arange(cw)[None, :, None] <= split_x).astype(np.float32)
    base_rgb = (1.0 - dark) * np.array(ACCENT_LIGHT_RGB, np.float32) + dark * np.array([255.0, 220.0, 214.0], np.float32)
    fill_rgb = (1.0 - dark) * np.array(ACCENT_RGB, np.float32) + dark * np.array([255.0, 102.0, 86.0], np.float32)
    act_rgb = filled * fill_rgb + (1.0 - filled) * base_rgb
    out = out * (1.0 - a_act) + act_rgb * a_act

    res = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert("RGBA")
    canvas.paste(res, (0, y0))
    return ax, aw


# ---------------------------------------------------------------------------
# Layer 3: Centered Pop-Down Bilingual Subtitles
# ---------------------------------------------------------------------------
def draw_bilingual_subs(
    canvas: Image.Image,
    zh_chunks: Optional[Sequence[str]],
    zh_active_idx: int,
    en_words: Optional[Sequence[str]],
    en_active_idx: int,
    font_zh: ImageFont.FreeTypeFont,
    font_en: ImageFont.FreeTypeFont,
    cx: int = 540,
    yc: int = 1500,
    elapsed: float = 1.0,
) -> None:
    y_off, sc, alpha = spring_pop_down(elapsed)

    if zh_chunks:
        lw, lh = 820, 112
        lay = Image.new("RGBA", (lw, lh), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        zw = sum(d.textlength(p, font=font_zh) for p in zh_chunks)
        x = lw / 2 - zw / 2
        for i, p in enumerate(zh_chunks):
            col = SUB_ACTIVE_RGBA if i == zh_active_idx else WHITE_RGBA
            d.text((x, 22), p, font=font_zh, fill=col, stroke_width=6, stroke_fill=INK_RGBA)
            x += d.textlength(p, font=font_zh)
        if abs(sc - 1.0) > 0.005:
            lay = lay.resize((max(1, round(lw * sc)), max(1, round(lh * sc))), Image.Resampling.LANCZOS)
        if alpha < 0.99:
            lay.putalpha(lay.getchannel("A").point(lambda v: int(v * alpha)))
        canvas.alpha_composite(lay, (round(cx - lay.size[0] / 2), round(yc - 52 - lay.size[1] / 2 + y_off)))

    if en_words:
        lw, lh = 820, 110
        lay = Image.new("RGBA", (lw, lh), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        sp = d.textlength(" ", font=font_en)
        ew = sum(d.textlength(w, font=font_en) for w in en_words) + sp * (len(en_words) - 1)
        x = lw / 2 - ew / 2
        for i, w in enumerate(en_words):
            col = SUB_ACTIVE_RGBA if i == en_active_idx else WHITE_RGBA
            d.text((x, 24), w, font=font_en, fill=col, stroke_width=7, stroke_fill=INK_RGBA)
            x += d.textlength(w, font=font_en) + sp
        if abs(sc - 1.0) > 0.005:
            lay = lay.resize((max(1, round(lw * sc)), max(1, round(lh * sc))), Image.Resampling.LANCZOS)
        if alpha < 0.99:
            lay.putalpha(lay.getchannel("A").point(lambda v: int(v * alpha)))
        canvas.alpha_composite(lay, (round(cx - lay.size[0] / 2), round(yc + 26 - lay.size[1] / 2 + y_off)))


def render_demo(out_path: Path) -> None:
    cv = make_warm_paper_canvas()
    f_disp = load_font([
        "/System/Library/Fonts/Supplemental/Futura.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ], 210)
    f_en = load_font([
        "/System/Library/Fonts/Supplemental/Futura.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ], 58)
    f_zh = load_font([
        "/System/Library/Fonts/PingFang.ttc",
        "/System/Library/Fonts/STHeiti Medium.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    ], 52)
    f_sub_en = load_font([
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ], 50)

    # Layer 1: Background display word
    draw_bg_word(cv, "INFINITE", f_disp, x=42, y=350, elapsed=1.0, alpha=0.07)

    # Layer 2: Demonstrate an oversized dark graphic crossing behind Zone 1 to trigger auto-inversion
    d = ImageDraw.Draw(cv)
    d.rectangle([520, 0, 1080, 1180], fill=(28, 26, 24, 255))

    # Layer 3: Bilingual Metro header + auto-inversion + centered subtitles
    tabs = [("石家庄", "metro"), ("分区", "zones"), ("图层", "layers"), ("画布", "canvas")]
    draw_metro_header(cv, tabs, active_idx=0, fill_frac=0.68, font_zh=f_zh, font_en=f_en)
    draw_bilingual_subs(
        cv,
        zh_chunks=["无限", "画布", "石家庄", "Metro"],
        zh_active_idx=2,
        en_words=["Shijiazhuang", "Metro", "Canvas"],
        en_active_idx=0,
        font_zh=f_zh,
        font_en=f_sub_en,
    )

    cv.convert("RGB").save(out_path)
    print(f"Wrote demo frame -> {out_path}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Shijiazhuang Metro Warm Paper Canvas starter renderer.")
    ap.add_argument("--demo", action="store_true", help="Render a sample 1080x1920 Shijiazhuang Metro frame.")
    ap.add_argument("-o", "--out", default="metro_demo_frame.png", help="Output path for --demo.")
    args = ap.parse_args()
    if args.demo:
        render_demo(Path(args.out))
    else:
        ap.print_help()
