# Shijiazhuang Metro — Infinite Warm Paper Canvas (Skill & Starter Repo)

Created by **Zhaoxiong Ding (`just Ding`)** · https://zxding.com

A vertical (`9:16`) video editing and editorial web design style built around **3 vertical zones** and **3 depth layers** so graphics feel like an infinite warm-paper canvas instead of a cramped PowerPoint deck.

## What's Inside

- [`SKILL.md`](SKILL.md) — Drop-in AI agent skill (works with Claude Code, Antigravity, Cursor, Codex, etc.) containing the full Shijiazhuang Metro layout rules, color tokens, typography, luminance-inverting semantic timeline spec, and delivery targets.
- [`metro_canvas.py`](metro_canvas.py) — Standalone Python (`Pillow` + `NumPy`) reference implementation of the bilingual WP7 Metro header with per-pixel Windows-pointer luminance inversion, Layer 1 spring-drop display typography, 3D perspective plane projection, and stroked bilingual pop-down subtitles.
- [`theme.css`](theme.css) — CSS custom properties for bringing the Shijiazhuang Metro Warm Paper palette and motion easing to web projects.
- [`LICENSE`](LICENSE) — **CC BY-NC 4.0** (Attribution-NonCommercial 4.0 International).

## Quick Start

### Use as an AI Agent Skill
Copy this folder into your agent's skills directory (for example `~/.claude/skills/shijiazhuang-metro/` or `.agents/skills/shijiazhuang-metro/`), then ask your agent to edit a vertical video or web layout using the `shijiazhuang-metro` skill.

### Run the Python Starter Demo
```bash
pip install pillow numpy
python3 metro_canvas.py --demo -o metro_demo_frame.png
```

## License

Licensed under **Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)**.

- **Attribution required:** Credit **Zhaoxiong Ding (`just Ding` · https://zxding.com)** and link to the license.
- **Non-commercial only:** Free for personal, educational, and non-commercial projects. For commercial licensing, email **zhaoxiongding@gmail.com**.
