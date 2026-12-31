"""Makes the static fonts in integrations/og-image/fonts/ from the site's variable fonts.

Satori (the share-card renderer) reads neither WOFF2 nor variable fonts, so the
card uses fixed instances at the widths and weights the site's CSS uses.
Run from the project root after `npm install`:

    python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli
    /tmp/fontvenv/bin/python scripts/og/instance-fonts.py
"""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ARCHIVO = 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'
FIGTREE = 'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'
INSTANCES = {
    'archivo-800-72': (ARCHIVO, {'wght': 800, 'wdth': 72}),  # h1
    'archivo-700-90': (ARCHIVO, {'wght': 700, 'wdth': 90}),  # .eyebrow
    'figtree-500': (FIGTREE, {'wght': 500}),
    'figtree-700': (FIGTREE, {'wght': 700}),
}

for name, (src, location) in INSTANCES.items():
    font = TTFont(src)
    font.flavor = None
    instantiateVariableFont(font, location, inplace=True)
    font.save(f'integrations/og-image/fonts/{name}.ttf')
    print(f'wrote integrations/og-image/fonts/{name}.ttf')
