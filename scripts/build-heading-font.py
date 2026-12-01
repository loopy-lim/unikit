from pathlib import Path
from sys import argv

from fontTools import subset
from fontTools.misc.transform import Transform
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
font = TTFont(argv[1], recalcTimestamp=False)
options = subset.Options()
options.hinting = False
options.name_IDs = ['*']
subsetter = subset.Subsetter(options=options)
subsetter.populate(text='웹과 모바일에 같은 제품 비교 와 코어 설치 가이드 연결'.replace(' ', ''))
subsetter.subset(font)
source = font.getGlyphSet()
transform = Transform().scale(1.27, 0.82)
outlines = {}
for name in font.getGlyphOrder():
    pen = TTGlyphPen(None)
    source[name].draw(TransformPen(pen, transform))
    outlines[name] = pen.glyph()
for name, glyph in outlines.items():
    font['glyf'][name] = glyph
    glyph.recalcBounds(font['glyf'])
    width, _ = font['hmtx'][name]
    font['hmtx'][name] = round(width * transform.xx), getattr(glyph, 'xMin', 0)

family = 'UniKit Wide Hangul'
for record in font['name'].names:
    value = {1: family, 2: 'Regular', 3: 'UniKitWideHangul-1.0', 4: family, 6: 'UniKitWideHangul'}.get(record.nameID)
    if value:
        record.string = value.encode(record.getEncoding())
font.flavor = 'woff2'
font.save(root / 'src/assets/unikit-wide-hangul.woff2')
