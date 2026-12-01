"""Cut the chrome artwork out of design/timlyn-design.webp into transparent pieces in public/art/.

Run from the project folder:   python tools/slice_design.py

How it works
- Each chrome element of the design (wordmark, splashes, DREAM IT art, globe, swooshes, icons) is cut
  into its own transparent layer, so the page can position and animate them independently.
- Text, buttons and neighbouring elements inside a crop are masked out with soft edges.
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

# name: (crop box, [masked-out boxes], {edge: fade px}) in design pixels.
# Each chrome element is its own layer so the page can move them independently (parallax, float, tilt).
PIECES = {
    # dripping wordmark + big star + orbit ring
    "wordmark": (
        (28, 118, 1000, 630),
        [
            (28, 118, 215, 248),  # top-left splash drips
            (762, 466, 1000, 630),  # right splash
            (28, 500, 72, 575),  # crosshair
            (214, 522, 810, 563),  # tagline
            (295, 577, 728, 635),  # subtitle
        ],
        {"top": 8, "right": 24, "left": 34},
    ),
    # liquid splash, top-left
    "splash-tl": ((0, 0, 216, 248), [(50, 22, 236, 66), (200, 60, 216, 248)], {"right": 16, "bottom": 18}),
    # liquid splash, right
    "splash-r": (
        (712, 462, 1024, 884),
        [(756, 462, 968, 514), (712, 518, 812, 566), (712, 636, 748, 742), (738, 792, 932, 900)],
        {"top": 24, "left": 26, "bottom": 22},
    ),
    # DREAM IT. TIMLYN IT. with its ring
    "dream": ((30, 950, 948, 1292), [(316, 1268, 714, 1325)], {"left": 40, "top": 14, "bottom": 10, "right": 50}),
    # wireframe globe + bottom-right splash
    "globe": ((630, 1256, 1024, 1536), [(630, 1256, 722, 1330), (630, 1360, 790, 1406)], {"left": 50, "top": 30}),
    # bottom-left purple swoosh
    "swoosh-bl": ((0, 1404, 600, 1536), [], {"top": 30, "right": 60}),
    # left swoosh + splash under the tiles
    "swoosh-l": ((0, 905, 330, 1028), [(94, 892, 330, 940)], {"right": 60, "top": 14, "bottom": 16}),
    # feature icons
    "icon-fast": ((150, 808, 230, 888), [], {}),
    "icon-model": ((365, 808, 445, 888), [], {}),
    "icon-infinite": ((580, 808, 660, 888), [], {}),
    "icon-creators": ((795, 808, 875, 888), [], {}),
}

OLD = ["hero-wordmark", "splash-l", "orbit-globe", "hero", "strip", "lower"]  # pieces from earlier layouts


def unscreen(img: Image.Image) -> Image.Image:
    a = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    alpha = a.max(axis=2)
    alpha = np.clip((alpha - 0.035) / 0.965, 0, 1)  # drop near-black noise
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip(a / safe, 0, 1)
    return Image.fromarray((np.dstack([rgb, alpha]) * 255).round().astype(np.uint8), "RGBA")


def fade(img: Image.Image, edges: dict) -> Image.Image:
    """Soften edges where a crop cuts through artwork, so no hard seams show."""
    w, h = img.size
    m = np.ones((h, w), np.float32)
    for edge, px in edges.items():
        ramp = np.linspace(0, 1, px, dtype=np.float32)
        if edge == "top":
            m[:px, :] *= ramp[:, None]
        elif edge == "bottom":
            m[h - px :, :] *= ramp[::-1][:, None]
        elif edge == "left":
            m[:, :px] *= ramp[None, :]
        elif edge == "right":
            m[:, w - px :] *= ramp[::-1][None, :]
    r, g, b, a = img.split()
    a = Image.fromarray((np.asarray(a, np.float32) * m).astype(np.uint8))
    return Image.merge("RGBA", (r, g, b, a))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    design = Image.open(SRC).convert("RGB")
    k = design.width / DESIGN_W  # 1 for the 1024 design, 2 for a 2x export
    sc = lambda b: tuple(round(v * k) for v in b)
    for name, (box, masks, edges) in PIECES.items():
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
        out = Image.merge("RGBA", (r, g, b, a))
        if edges:
            out = fade(out, {k2: round(v * k) for k2, v in edges.items()})
        out.save(OUT / f"{name}.webp", "WEBP", quality=92, method=6)
        print(f"{name:14s} {piece.size}")
    for name in OLD:
        (OUT / f"{name}.webp").unlink(missing_ok=True)


if __name__ == "__main__":
    main()
