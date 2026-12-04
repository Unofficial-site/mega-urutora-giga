#!/usr/bin/env python3
"""Create search-use watermarked copies of site images.

Display images stay untouched; these copies are only registered in the
image sitemap so search results show the watermarked version.
Usage: watermark.py <input> <output.webp> [text]
"""
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
TEXT = "megaurtr-fan.com"
ANGLE = -28


def watermark(src: str, dst: str, text: str = TEXT) -> None:
    base = Image.open(src).convert("RGBA")
    w, h = base.size

    # Oversized overlay so rotation covers the corners.
    ow, oh = int(w * 1.7), int(h * 1.7)
    overlay = Image.new("RGBA", (ow, oh), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)

    font_size = max(18, w // 32)
    font = ImageFont.truetype(FONT, font_size)
    step_x = int(font_size * len(text) * 0.62) + font_size * 2
    step_y = font_size * 4
    for y in range(0, oh, step_y):
        offset = (y // step_y % 2) * (step_x // 2)
        for x in range(-step_x, ow, step_x):
            d.text((x + offset + 1, y + 1), text, font=font, fill=(0, 0, 0, 90))
            d.text((x + offset, y), text, font=font, fill=(255, 255, 255, 128))

    overlay = overlay.rotate(ANGLE, resample=Image.BICUBIC, center=(ow // 2, oh // 2))
    left, top = (ow - w) // 2, (oh - h) // 2
    overlay = overlay.crop((left, top, left + w, top + h))

    out = Image.alpha_composite(base, overlay)
    if dst.endswith(".webp"):
        out.save(dst, "WEBP", quality=88, method=6)
    else:
        out.convert("RGB").save(dst, quality=90)
    print(f"{dst}: {out.size}")


if __name__ == "__main__":
    watermark(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else TEXT)
