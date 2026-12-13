#!/usr/bin/env python3
"""Assembles the single-file web app docs/index.html from web/template.html and web/src/*.js.

Usage:  python3 web/build.py
The output is one self-contained HTML file (inline CSS, JavaScript and icon) that works offline.
"""
import base64
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / 'docs' / 'index.html'

# Order matters: later files use what earlier ones define.
SOURCES = [
    'dmc-data.js',       # DMC thread colours
    'color.js',          # colour maths, image sampling and adjustments
    'i18n.js',           # texts, t(), small localStorage helper
    'render-common.js',  # canvas helpers, “Made with CraftDora” label
    'stitch-engine.js',  # image → cross-stitch pattern
    'stitch-render.js',  # chart, stitched preview, print pages
    'pbn-engine.js',     # image → paint by numbers
    'pbn-render.js',     # outline sheet, painted preview, key, print pages
    'core.js',           # shared UI: stage, panels, crop, start screen, export helpers
    'stash.js',          # the user's paint stash
    'stitch-ui.js',      # cross-stitch workspace
    'pbn-ui.js',         # paint-by-numbers workspace
    'app.js',            # start-up
]


def main():
    template = (ROOT / 'template.html').read_text(encoding='utf-8')
    icon = 'data:image/png;base64,' + base64.b64encode((ROOT / 'assets' / 'icon.png').read_bytes()).decode('ascii')
    script = '\n'.join((ROOT / 'src' / name).read_text(encoding='utf-8').rstrip() + '\n' for name in SOURCES)
    if '</script' in script.lower():
        raise SystemExit('A source file contains "</script" – that would break the inline script.')
    html = template.replace('{{ICON}}', icon).replace('{{SCRIPT}}', script.rstrip())
    OUT.write_text(html, encoding='utf-8')
    print(f'Wrote {OUT.relative_to(ROOT.parent)} ({len(html.encode("utf-8")) / 1024:.0f} KB)')


if __name__ == '__main__':
    main()
