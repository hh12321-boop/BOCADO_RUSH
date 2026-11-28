#!/usr/bin/env python3
"""Build the Bocado Rush installable web app (PWA) from the single-page source.

Usage:  python3 tools/build.py [path/to/bocado-rush.html]

Reads the page (by default ../bocado-rush.html, next to this app folder),
wraps it in a full HTML document with the app manifest, icons and app.js,
and writes index.html. It also stamps a new cache version into sw.js so
installed copies pick up the update.
"""
import hashlib
import pathlib
import re
import sys

APP = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else APP.parent / "bocado-rush.html"

src = SRC.read_text(encoding="utf-8")

# Split the page into head parts (title, font links, first <style>) and the body.
style_end = src.index("</style>") + len("</style>")
head_part, body_part = src[:style_end], src[style_end:]
head_part = re.sub(r'<meta name="claude:[^>]*>\n?', "", head_part)

HEAD = """<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Retos de comida para streamers: comandas paso a paso con voz, códigos para el chat, grabación en vídeo y superposición para OBS.">
<meta name="theme-color" content="#17141c">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Bocado Rush">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="icon" type="image/svg+xml" href="icons/icon.svg">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>
:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0;font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-text-size-adjust:100%}
img{max-width:100%}
[hidden]{display:none!important}
</style>
"""

out = HEAD + head_part.strip() + "\n</head>\n<body>\n" + body_part.strip() + '\n<script src="app.js" defer></script>\n</body>\n</html>\n'
(APP / "index.html").write_text(out, encoding="utf-8")

# Stamp the service worker cache with a hash of everything it serves.
h = hashlib.sha256()
for name in ["index.html", "app.js", "manifest.webmanifest"]:
    h.update((APP / name).read_bytes())
version = h.hexdigest()[:10]
sw = (APP / "sw.js").read_text(encoding="utf-8")
sw = re.sub(r'const VERSION = "[^"]*";', f'const VERSION = "{version}";', sw)
(APP / "sw.js").write_text(sw, encoding="utf-8")

print(f"index.html written from {SRC.name} ({len(out)//1024} KB), cache version {version}")
