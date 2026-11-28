#!/usr/bin/env python3
"""Draw the Bocado Rush app icons: a bitten saffron bun inside a kitchen-timer ring.

Usage:  python3 tools/make_icons.py   (needs Pillow)
"""
import math
import pathlib

from PIL import Image, ImageDraw

OUT = pathlib.Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)

BG = (23, 20, 28)
SAFFRON = (255, 182, 39)
CHILI = (239, 91, 58)
TRACK = (61, 54, 71)
SS = 4  # supersampling for smooth edges


def draw(size, *, maskable=False, rounded=True):
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable or not rounded:
        d.rectangle([0, 0, S, S], fill=BG)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=BG)

    # Maskable icons keep the art inside the central 80 % safe zone.
    scale = 0.62 if maskable else 0.78
    c = S / 2
    R = S * scale / 2
    w = R * 0.16

    # Timer ring: grey track plus a 300° saffron arc, ending in a chili tip.
    box = [c - R + w / 2, c - R + w / 2, c + R - w / 2, c + R - w / 2]
    d.ellipse(box, outline=TRACK, width=int(w))
    d.arc(box, start=-90, end=210, fill=SAFFRON, width=int(w))
    ang = math.radians(210)
    rr = R - w / 2
    tx, ty = c + rr * math.cos(ang), c + rr * math.sin(ang)
    d.ellipse([tx - w * 0.75, ty - w * 0.75, tx + w * 0.75, ty + w * 0.75], fill=CHILI)

    # Bun with a bite taken out of the top right.
    b = R * 0.56
    bun = Image.new("L", (S, S), 0)
    bd = ImageDraw.Draw(bun)
    bd.ellipse([c - b, c - b, c + b, c + b], fill=255)
    for dx, dy, r in [(0.6, -0.6, 0.36), (0.86, -0.2, 0.3), (0.2, -0.88, 0.3)]:
        x, y = c + dx * b, c + dy * b
        bd.ellipse([x - r * b, y - r * b, x + r * b, y + r * b], fill=0)
    img.paste(Image.new("RGBA", (S, S), SAFFRON), (0, 0), bun)

    # Three sesame seeds.
    for sx, sy in [(-0.35, -0.25), (0.05, -0.42), (-0.1, 0.05)]:
        x, y = c + sx * b, c + sy * b
        d.ellipse([x - b * 0.07, y - b * 0.045, x + b * 0.07, y + b * 0.045], fill=BG)

    return img.resize((size, size), Image.LANCZOS)


draw(192).save(OUT / "icon-192.png")
draw(512).save(OUT / "icon-512.png")
draw(512, maskable=True).save(OUT / "maskable-512.png")
draw(180, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")
draw(64).save(OUT / "favicon-64.png")

# Simple SVG version for browsers that prefer vector favicons.
(OUT / "icon.svg").write_text(
    """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<rect width="100" height="100" rx="22" fill="#17141c"/>
<circle cx="50" cy="50" r="32.8" fill="none" stroke="#3d3647" stroke-width="6.2"/>
<path d="M50 17.2 A32.8 32.8 0 1 1 21.6 66.4" fill="none" stroke="#ffb627" stroke-width="6.2"/>
<circle cx="21.6" cy="66.4" r="4.7" fill="#ef5b3a"/>
<mask id="bite"><rect width="100" height="100" fill="#fff"/>
<circle cx="63.5" cy="36.5" r="6.5" fill="#000"/><circle cx="69.1" cy="46.1" r="5.2" fill="#000"/><circle cx="54.7" cy="30.4" r="5.2" fill="#000"/></mask>
<circle cx="50" cy="50" r="21.8" fill="#ffb627" mask="url(#bite)"/>
<g fill="#17141c"><ellipse cx="42.4" cy="44.5" rx="1.5" ry="1"/><ellipse cx="51.1" cy="40.8" rx="1.5" ry="1"/><ellipse cx="47.8" cy="51.1" rx="1.5" ry="1"/></g>
</svg>
""",
    encoding="utf-8",
)
print("icons written to", OUT)
