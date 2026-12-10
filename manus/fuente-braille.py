# Genera fonts/braille.woff2: los 256 caracteres braille (U+2800–28FF) como puntos
# en una rejilla regular. Hace falta porque cada sistema pinta el braille con su
# fuente (macOS dibuja también los puntos vacíos) y el dibujo salía distinto.
# Solo se vuelve a correr si se quiere cambiar el punto:
#   pip install fonttools brotli && python manus/fuente-braille.py
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ADV, R = 700, 64                      # ancho de un carácter y radio del punto (em = 1000)
XS, YS = (175, 525), (811, 524, 236, -51)
BITS = ((0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2), (0, 3), (1, 3))  # bit → (columna, fila)

def dot(pen, cx, cy):
    # un círculo con cuatro curvas (el punto de control, en la esquina)
    pen.moveTo((cx + R, cy))
    pen.qCurveTo((cx + R, cy - R), (cx, cy - R))
    pen.qCurveTo((cx - R, cy - R), (cx - R, cy))
    pen.qCurveTo((cx - R, cy + R), (cx, cy + R))
    pen.qCurveTo((cx + R, cy + R), (cx + R, cy))
    pen.closePath()

names, glyphs, cmap = ['.notdef'], {}, {}
pen = TTGlyphPen(None); glyphs['.notdef'] = pen.glyph()
for n in range(256):
    name = f'braille{n:02X}'
    pen = TTGlyphPen(None)
    for bit, (col, row) in enumerate(BITS):
        if n >> bit & 1:
            dot(pen, XS[col], YS[row])
    glyphs[name] = pen.glyph(); names.append(name); cmap[0x2800 + n] = name

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(names)
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (ADV, 0) for g in names})
fb.setupHorizontalHeader(ascent=880, descent=-120)
fb.setupNameTable({'familyName': 'braille', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=955, usWinDescent=195)
fb.setupPost()
fb.font.flavor = 'woff2'
fb.save('fonts/braille.woff2')
print('fonts/braille.woff2')
