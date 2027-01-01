#!/usr/bin/env python3
"""Prepares the fonts in vendor/fonts from the original TTF files of the official repository
github.com/google/fonts (ofl/ folder). It is NOT part of the build: run it only to update the fonts.

Usage:
  python3 -m venv venv && ./venv/bin/pip install fonttools brotli
  ./venv/bin/python scripts/prepare-fonts.py <folder with the downloaded TTF files> vendor/fonts

Files expected in the source folder (downloaded from raw.githubusercontent.com/google/fonts/main/ofl/...):
  playwritebr/PlaywriteBR[wght].ttf        -> saved as PlaywriteBR-wght.ttf
  ralewaydots/RalewayDots-Regular.ttf
  fredoka/Fredoka[wdth,wght].ttf           -> saved as Fredoka-wdth-wght.ttf
"""
import json, sys, os
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
from fontTools.pens.boundsPen import BoundsPen

source, target = sys.argv[1], sys.argv[2]
LATIN = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026]

def write_subset(font, unicodes, output):
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.flavor = "woff2"
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    font.flavor = "woff2"
    font.save(output)
    print(output, os.path.getsize(output), "bytes")

def metrics(font):
    cmap = font.getBestCmap(); hm = font["hmtx"]; gs = font.getGlyphSet()
    def bounds(ch):
        bp = BoundsPen(gs); gs[cmap[ord(ch)]].draw(bp); return bp.bounds
    adv = {chr(c): hm[cmap[c]][0] for c in LATIN if c in cmap}
    return {
        "upm": font["head"].unitsPerEm,
        "xHeight": round(bounds("x")[3]),
        "ascender": round(max(bounds("l")[3], bounds("b")[3])),
        "capHeight": round(bounds("H")[3]),
        "descender": round(min(bounds("g")[1], bounds("p")[1])),
        "advance": adv,
    }

m = {}
# Playwrite BR (cursive): keeps the weight axis 100-400
f = TTFont(os.path.join(source, "PlaywriteBR-wght.ttf")); m["cursiva"] = metrics(f)
write_subset(f, LATIN, os.path.join(target, "playwrite-br.woff2"))
# Only the letters of the brand, for the logo (tiny file loaded on every page)
f = TTFont(os.path.join(source, "PlaywriteBR-wght.ttf"))
f = instancer.instantiateVariableFont(f, {"wght": 400})
write_subset(f, [ord(c) for c in "Imprime Aí"], os.path.join(target, "playwrite-br-logo.woff2"))
# Raleway Dots (dotted print letters)
f = TTFont(os.path.join(source, "RalewayDots-Regular.ttf")); m["bastao"] = metrics(f)
write_subset(f, LATIN, os.path.join(target, "raleway-dots.woff2"))
# Fredoka (interface titles): width fixed at 100, weight 400-700
f = TTFont(os.path.join(source, "Fredoka-wdth-wght.ttf"))
f = instancer.instantiateVariableFont(f, {"wdth": 100, "wght": (400, 700)})
tmp = os.path.join(target, "_fredoka-tmp.ttf"); f.save(tmp); f = TTFont(tmp)  # saves again before subsetting (avoids a gvar error)
write_subset(f, LATIN, os.path.join(target, "fredoka.woff2")); os.remove(tmp)

with open(os.path.join(target, "metrics.json"), "w", encoding="utf-8") as fp:
    json.dump(m, fp, ensure_ascii=False, separators=(",", ":"))
print("metrics.json ok", {k: {x: v[x] for x in v if x != "advance"} for k, v in m.items()})
