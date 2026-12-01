"""Make the site's icons and link-preview image from your logo kit.

Run from the project folder:   python tools/make_brand_assets.py

- Favicon + app icons: Logo 11 (chrome star) from design/TIMLYN.FX Chrome Logo Branding Kit.png
    public/favicon-32.png, public/favicon-48.png   (transparent, for browser tabs)
    public/apple-touch-icon.png                    (180×180 on black, for iPhone home screens)
    public/icon-512.png                            (512×512 on black, for Android / PWA)
- Link preview (what WhatsApp, X, LinkedIn, iMessage show when the URL is shared):
    public/og-image.png  1200×630: the Logo 01 wordmark (public/art/wordmark.webp), tagline and URL.

If you export Logo 11 bigger (e.g. design/logo-11-icon.png at 1024px), it is used instead of the kit crop.
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / "design" / "TIMLYN.FX Chrome Logo Branding Kit.png"
ICON_EXPORT = ROOT / "design" / "logo-11-icon.png"
WORDMARK = ROOT / "public" / "art" / "wordmark.webp"
PUB = ROOT / "public"
FONTS = ROOT / "node_modules" / "@fontsource"

LOGO_11_BOX = (352, 800, 598, 1012)  # in the 1254×1254 kit, above the "LOGO 11" label
SITE_URL = "timlyn-fx.sakur4.workers.dev"  # change when the custom domain is live


def unscreen(img: Image.Image) -> Image.Image:
    """Black → transparent, keeping glows soft (alpha = brightness)."""
    a = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    alpha = np.clip((a.max(axis=2) - 0.04) / 0.96, 0, 1)
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgba = np.dstack([np.clip(a / safe, 0, 1), alpha])
    return Image.fromarray((rgba * 255).round().astype(np.uint8), "RGBA")


def square(img: Image.Image, pad: float = 0.06) -> Image.Image:
    bbox = img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0, *img.size)
    img = img.crop(bbox)
    side = int(max(img.size) * (1 + pad * 2))
    out = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    out.alpha_composite(img, ((side - img.width) // 2, (side - img.height) // 2))
    return out


def on_black(img: Image.Image, size: int, glow=(139, 92, 246)) -> Image.Image:
    bg = Image.new("RGBA", (size, size), (5, 3, 8, 255))
    halo = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse((size * 0.2, size * 0.2, size * 0.8, size * 0.8), fill=(*glow, 90))
    bg.alpha_composite(halo.filter(ImageFilter.GaussianBlur(size * 0.12)))
    bg.alpha_composite(img.resize((size, size), Image.LANCZOS))
    return bg.convert("RGB")


def icons():
    src = Image.open(ICON_EXPORT) if ICON_EXPORT.exists() else Image.open(KIT).crop(LOGO_11_BOX)
    star = square(unscreen(src))
    for s in (32, 48):
        star.resize((s, s), Image.LANCZOS).save(PUB / f"favicon-{s}.png")
    on_black(square(unscreen(src), pad=0.14), 180).save(PUB / "apple-touch-icon.png")
    on_black(square(unscreen(src), pad=0.14), 512).save(PUB / "icon-512.png")
    print("icons: favicon-32/48, apple-touch-icon, icon-512")


def sparkle(d: ImageDraw.ImageDraw, x: float, y: float, r: float, fill):
    k = r * 0.16
    d.polygon([(x, y - r), (x + k, y - k), (x + r, y), (x + k, y + k), (x, y + r), (x - k, y + k), (x - r, y), (x - k, y - k)], fill=fill)


def og_image():
    W, H = 1200, 630
    img = Image.new("RGBA", (W, H), (5, 3, 8, 255))

    # violet glow + faint grid floor
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((180, 40, 1020, 520), fill=(139, 92, 246, 70))
    gd.ellipse((900, 380, 1400, 760), fill=(124, 58, 237, 60))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(grid)
    for x in range(-600, W + 600, 70):
        g.line([(W / 2 + (x - W / 2) * 0.35, 430), (x, H)], fill=(177, 140, 255, 40), width=1)
    for i, y in enumerate((440, 458, 482, 514, 556, 610)):
        g.line([(0, y), (W, y)], fill=(177, 140, 255, 30 + i * 6), width=1)
    img.alpha_composite(grid)

    # wordmark (Logo 01)
    wm = Image.open(WORDMARK).convert("RGBA")
    w = 930
    wm = wm.resize((w, round(wm.height * w / wm.width)), Image.LANCZOS)
    img.alpha_composite(wm, ((W - w) // 2, 22))

    d = ImageDraw.Draw(img)
    for x, y, r in ((96, 92, 16), (1110, 70, 22), (1058, 300, 10), (150, 420, 12), (1000, 470, 9)):
        sparkle(d, x, y, r, (255, 255, 255, 230))

    # tagline + url in the site's fonts
    michroma = ImageFont.truetype(str(FONTS / "michroma/files/michroma-latin-400-normal.woff"), 30)
    mono = ImageFont.truetype(str(FONTS / "space-mono/files/space-mono-latin-400-normal.woff"), 22)
    words = ["BUILD", "AUTOMATE", "EVOLVE"]
    gap = 54
    widths = [d.textlength(t, font=michroma) for t in words]
    total = sum(widths) + gap * 2 * (len(words) - 1)
    x, y = (W - total) / 2, 500
    for i, t in enumerate(words):
        d.text((x, y), t, font=michroma, fill=(214, 200, 255, 255))
        x += widths[i]
        if i < len(words) - 1:
            sparkle(d, x + gap, y + 19, 11, (255, 255, 255, 255))
            x += gap * 2
    tw = d.textlength(SITE_URL, font=mono)
    d.text(((W - tw) / 2, 566), SITE_URL, font=mono, fill=(164, 156, 189, 255))

    img.convert("RGB").save(PUB / "og-image.png", optimize=True)
    print("og-image.png 1200x630")


if __name__ == "__main__":
    icons()
    og_image()
