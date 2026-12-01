"""Cut the chrome artwork out of design/timlyn-design.webp into transparent pieces in public/art/.

Run from the project folder:   python tools/slice_design.py

How it works
- The design (1024x1536) is cut into three full-width bands that stack edge to edge:
    hero   y 0–800     (nav, wordmark, splashes, ring around the Get Started button)
    strip  y 800–935   (behind the four feature tiles)
    lower  y 935–1536  (DREAM IT. TIMLYN IT., globe, bottom splashes)
  plus the four tile icons.
- Areas holding text/buttons/tiles are masked out with soft edges: the page rebuilds those as real HTML
  at the same design coordinates (see src/components/Home.tsx).
- Black is turned into transparency ("unscreen"): alpha = brightness, so glints and purple glows keep
  their soft edges.

For sharper art on big screens, export the design at 2x (2048 wide) from your design tool, save it over
design/timlyn-design.webp and re-run: all coordinates are in 1024-wide design pixels and get scaled.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "design" / "timlyn-design.webp"
OUT = ROOT / "public" / "art"
DESIGN_W = 1024

# name: (crop box, [masked-out boxes]) in design pixels
PIECES = {
    "hero": (
        (0, 0, 1024, 800),
        [
            (50, 22, 236, 66),  # nav logo
            (318, 32, 702, 60),  # nav links
            (820, 22, 980, 68),  # nav Get Started
            (214, 522, 810, 563),  # BUILD ✦ AUTOMATE ✦ EVOLVE
            (295, 577, 728, 635),  # subtitle
            (356, 656, 668, 736),  # Get Started pill (the chrome ring around it stays)
        ],
    ),
    "strip": (
        (0, 800, 1024, 935),
        [
            (94, 792, 930, 899),  # tile frames + icons
            (128, 897, 892, 936),  # tile labels
        ],
    ),
    "lower": (
        (0, 935, 1024, 1536),
        [
            (316, 1271, 714, 1325),  # IDEAS TO REALITY, POWERED BY TIMLYN.FX.
            (46, 1351, 259, 1413),  # LEARN MORE
            (258, 1365, 782, 1403),  # line with star
        ],
    ),
    "icon-fast": ((150, 808, 230, 888), []),
    "icon-model": ((365, 808, 445, 888), []),
    "icon-infinite": ((580, 808, 660, 888), []),
    "icon-creators": ((795, 808, 875, 888), []),
}

OLD = ["hero-wordmark", "splash-tl", "splash-r", "splash-l", "orbit-globe", "dream"]  # earlier RYZE pieces


def unscreen(img: Image.Image) -> Image.Image:
    a = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    alpha = a.max(axis=2)
    alpha = np.clip((alpha - 0.035) / 0.965, 0, 1)  # drop near-black noise
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip(a / safe, 0, 1)
    return Image.fromarray((np.dstack([rgb, alpha]) * 255).round().astype(np.uint8), "RGBA")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    design = Image.open(SRC).convert("RGB")
    k = design.width / DESIGN_W  # 1 for the 1024 design, 2 for a 2x export
    sc = lambda b: tuple(round(v * k) for v in b)
    for name, (box, masks) in PIECES.items():
        keep = Image.new("L", design.size, 255)
        d = ImageDraw.Draw(keep)
        for m in masks:
            d.rectangle(sc(m), fill=0)
        keep = keep.filter(ImageFilter.GaussianBlur(4 * k))
        piece = unscreen(design.crop(sc(box)))
        r, g, b, a = piece.split()
        a = Image.fromarray(
            (np.asarray(a, np.float32) * np.asarray(keep.crop(sc(box)), np.float32) / 255).astype(np.uint8)
        )
        Image.merge("RGBA", (r, g, b, a)).save(OUT / f"{name}.webp", "WEBP", quality=92, method=6)
        print(f"{name:14s} {piece.size}")
    for name in OLD:
        (OUT / f"{name}.webp").unlink(missing_ok=True)


if __name__ == "__main__":
    main()
