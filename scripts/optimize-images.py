"""Generate responsive WebP derivatives for hub card and hero artwork.

Requirement: Pillow with WebP support (`pip install pillow`).

Usage (from the repository root):
    python scripts/optimize-images.py

Outputs `public/optimized/<name>-<width>.webp` at the standard card widths
(480, 768, 1200) and hero widths (480, 768, 1376). The original JPEG files stay
in place as social share images and `<picture>` fallbacks.
"""

from __future__ import annotations

import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
HUB_CARDS_FILE = ROOT / "src" / "data" / "hubCards.ts"
OUTPUT_DIR = ROOT / "public" / "optimized"
CARD_WIDTHS = (480, 768, 1200)
HERO_WIDTHS = (480, 768, 1376)
HERO_IMAGE = "/src/assets/images/khilafa_mushaf_golden_1798394262383.jpg"
QUALITY = 80


def collect_images() -> dict[str, set[int]]:
    source = HUB_CARDS_FILE.read_text(encoding="utf-8")
    card_paths = re.findall(r"img:\s*'(/src/assets/images/[^']+)'", source)
    images: dict[str, set[int]] = {}
    for path in card_paths:
        images.setdefault(path, set()).update(CARD_WIDTHS)
    images.setdefault(HERO_IMAGE, set()).update(HERO_WIDTHS)
    return images


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    images = collect_images()
    written = 0
    total_bytes = 0
    for web_path, widths in images.items():
        src = ROOT / web_path.lstrip("/")
        if not src.exists():
            raise FileNotFoundError(f"Missing source image: {src}")
        with Image.open(src) as opened:
            image = opened.convert("RGB")
        stem = src.stem
        for width in sorted(widths):
            if width > image.width:
                continue
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            out = OUTPUT_DIR / f"{stem}-{width}.webp"
            resized.save(out, "WEBP", quality=QUALITY, method=6)
            size = out.stat().st_size
            written += 1
            total_bytes += size
    print(
        f"[optimize-images] wrote {written} WebP files for {len(images)} images "
        f"({total_bytes / 1024:.0f} KiB total)"
    )


if __name__ == "__main__":
    main()
