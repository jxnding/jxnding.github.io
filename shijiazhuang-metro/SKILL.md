---
name: shijiazhuang-metro
description: Produce vertical (9:16) explainer and devlog videos in the Shijiazhuang Metro (Infinite Metro Warm Paper Canvas) style — 3 vertical zones, 3 depth layers, bilingual WP7 Metro semantic timeline with per-pixel luminance inversion, oversized graphics, and BEN3 virtual green screen cutouts. Licensed under CC BY-NC 4.0 by Zhaoxiong Ding (zxding.com).
---

# Shijiazhuang Metro — Infinite Warm Paper Canvas Style

> **Author:** Zhaoxiong Ding (`just Ding` · https://zxding.com)  
> **License:** Creative Commons Attribution-NonCommercial 4.0 International (`CC BY-NC 4.0`).  
> Free for personal, educational, and non-commercial use with attribution to **Zhaoxiong Ding (zxding.com)**. Commercial use requires written permission (`zhaoxiongding@gmail.com`).

Shijiazhuang Metro is a vertical (`1080 × 1920`, 60 fps) video editing and visual layout system designed to feel like an **infinite warm-paper editorial canvas** instead of a cramped PowerPoint deck.

---

## 1. The 3 Vertical Zones (Top → Bottom)

1. **Zone 1 — Top Semantic Chapter Timeline (`y = 200..330`)**
   - Windows Phone 7 Metro horizontal pivot header displaying all chapter names (bilingual Chinese + lowercase English, e.g. `石家庄 metro  分区 zones  图层 layers`).
   - Inactive chapters sit at ~28% muted ink.
   - The active chapter acts as a **word-as-a-progress-bar**: starts in light vermilion-pink (`#E89E96`) and sweeps left-to-right into deep Editorial Vermilion (`#C2261E`) over the chapter duration.
   - **Windows-Pointer Adaptive Luminance Inversion:** Sample the underlying pixel luminance behind the header strip per frame. Wherever dark graphics, hair, or clothing cross behind header letters (`lum < 145`), automatically invert/lift the letters to luminous warm-white (`#F8F4EC`) / bright coral (`#FF6656`) so the timeline stays razor-legible even when graphics expand all the way to `y = 0`.
2. **Zone 2 — Oversized Infinite Graphics Canvas (`y = 0..1920`)**
   - Never trap visuals inside a cramped middle-third box or PowerPoint slide border.
   - Let real product pages, full-height screenshots, 3D renders, and photography expand organically across the entire vertical canvas (`0..1920`), bleeding behind both the talking head and (when desired) up behind the auto-inverting header.
   - Show real receipts (actual UIs, code, tables, clean true-alpha cutouts) — avoid generic stock metaphors or subtitle-echo banners.
3. **Zone 3 — Bottom Talking Head + Detached Subtitles (`y = 1150..1920`)**
   - Cut out the presenter using a neural alpha matte (**BEN3** / virtual green screen) anchored cleanly to the bottom edge (`y = 1920`) with **zero cutout boxes, zero artificial bottom blur/fade, and zero drop-shadow halos**.
   - Center pop-down subtitles cleanly (`cx = 540`, max width `≤ 605 px` so `x = 238..842` clears right-rail platform icons on TikTok/Reels/Shorts).

---

## 2. The 3 Depth Layers (Back → Front)

| Layer | Z-Order | Content | Motion Grammar |
| --- | --- | --- | --- |
| **Layer 1** | Backmost | `#EFE9DC` Warm Paper + oversized low-contrast geometric display words (`Futura` / geometric sans) | Spring-drop entrance on beat changes, settling to ~5–10% ink |
| **Layer 2** | Middle | Oversized full-canvas graphics, real web/app captures, 3D renders, photography | Clean cubic ease-out slides/scales; zero rounded PowerPoint cards |
| **Layer 3** | Frontmost | Top WP7 Metro semantic timeline (auto-inverting) + BEN3 presenter cutout + stroked pop-down subtitles | Spring pop-down subtitles (`dur = 0.14s`), continuous word-sweep progress bar |

---

## 3. Exact Visual Tokens

```json
{
  "canvas": { "width": 1080, "height": 1920, "fps": 60, "colorspace": "SDR Rec.709" },
  "palette": {
    "warmPaper":      "#EFE9DC",
    "warmPaperAlt":   "#E5DEC9",
    "ink":            "#161512",
    "mutedInk":       "#706A60",
    "editorialRed":   "#C2261E",
    "vermilionLight": "#E89E96",
    "invertedCoral":  "#FF6656",
    "subtitleWhite":  "#FCFAF6",
    "subtitleActive": "#FFE135"
  },
  "typography": {
    "display": "Futura / Avenir Next / Geometric Sans",
    "chinese": "Noto Sans SC Black (Mainland Simplified; avoid STHeiti)",
    "mono":    "Menlo / JetBrains Mono"
  }
}
```

### Single Activation Color Rule
- Do **not** use traffic-light `red = bad / green = good` styling.
- Use neutral warm-paper tonal planes (`#EFE9DC`, `#E8E2D4`, `#E0D9CA`) + `#161512` ink + **one** focus accent (**Editorial Vermilion `#C2261E`**) that means *"active / in focus"*.

---

## 4. Signature Motion Primitives

1. **Opening Hook (0.00–1.30 s):** Full-height (`0..1920`) 3-way diagonal slash progressive reveal across neutral warm-paper planes (`skew` / diagonal polygon masks) with subtle impact shake.
2. **Cubic Ease-Out:** `ease(x) = 1 - (1 - x)^3` for clean mechanical Metro slides.
3. **Spring Pop-Down (`0.14 s`):**
   ```python
   y = -24.0 * math.exp(-5.8 * u) * math.cos(u * math.pi * 1.4)
   s = 1.0 + 0.08 * math.exp(-6.0 * u) * math.cos(u * math.pi * 1.3)
   ```
4. **Bilingual Subtitle Rhythm:**
   - Stack Mainland Simplified Chinese (`NotoSansSC-Black`) in **2–3 character rhythmic chunks** above crisp English.
   - Use shadow-free white text (`#FCFAF6`) with thick `#161512` stroke (`6–7 px`) and active-word highlight (`#FFE135`).

---

## 5. Technical Delivery Targets

- **Video:** `1080 × 1920`, `60 fps` CFR, H.264 High, `yuv420p`, SDR Rec.709 (`bt709`).
- **Audio:** AAC `48 kHz`, `192 kbps`, integrated loudness around `-11.0 LUFS`, encoded true peak `≤ -1.0 dBTP`.
- **Virtual Green Screen:** Run [PramaLLC/BEN3](https://huggingface.co/PramaLLC/BEN3) (or equivalent high-resolution video matting) to generate a clean per-frame alpha matte for Layer 3.

---

## 6. Included Starter Code

See `metro_canvas.py` in this package for ready-to-use Python (Pillow + NumPy) implementations of:
- `draw_metro_header()` — bilingual WP7 Metro semantic timeline with per-pixel luminance inversion and word-as-a-progress-bar sweep
- `draw_bg_word()` — Layer 1 oversized spring-drop display typography
- `draw_bilingual_subs()` — centered stroked pop-down bilingual subtitles
- `project_plane()` — 3D homography projection for exploded layer breakdowns
- Run `python3 metro_canvas.py --demo` to render a 1080×1920 sample frame immediately.

---

## Attribution & Licensing (`CC BY-NC 4.0`)

If you use this style, skill, or starter code in a non-commercial project, please include credit:
> *"Editing style based on Shijiazhuang Metro by Zhaoxiong Ding (zxding.com), licensed under CC BY-NC 4.0."*

For commercial licensing inquiries, contact **zhaoxiongding@gmail.com**.
