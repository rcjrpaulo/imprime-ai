#!/usr/bin/env python3
"""Prepara as fontes de vendor/fontes a partir dos TTF originais do repositório oficial
github.com/google/fonts (pasta ofl/). NÃO faz parte do build: rode só para atualizar as fontes.

Uso:
  python3 -m venv venv && ./venv/bin/pip install fonttools brotli
  ./venv/bin/python scripts/preparar-fontes.py <pasta com os TTF baixados> vendor/fontes

Arquivos esperados na pasta de origem (baixados de raw.githubusercontent.com/google/fonts/main/ofl/...):
  playwritebr/PlaywriteBR[wght].ttf        -> salvo como PlaywriteBR-wght.ttf
  ralewaydots/RalewayDots-Regular.ttf
  fredoka/Fredoka[wdth,wght].ttf           -> salvo como Fredoka-wdth-wght.ttf
"""
import json, sys, os
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
from fontTools.pens.boundsPen import BoundsPen

origem, destino = sys.argv[1], sys.argv[2]
LATIN = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026]

def subconjunto(fonte, unicodes, saida):
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.flavor = "woff2"
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(fonte)
    fonte.flavor = "woff2"
    fonte.save(saida)
    print(saida, os.path.getsize(saida), "bytes")

def metricas(fonte):
    cmap = fonte.getBestCmap(); hm = fonte["hmtx"]; gs = fonte.getGlyphSet()
    def topo(ch):
        bp = BoundsPen(gs); gs[cmap[ord(ch)]].draw(bp); return bp.bounds
    adv = {chr(c): hm[cmap[c]][0] for c in LATIN if c in cmap}
    return {
        "upm": fonte["head"].unitsPerEm,
        "xAltura": round(topo("x")[3]),
        "ascendente": round(max(topo("l")[3], topo("b")[3])),
        "maiuscula": round(topo("H")[3]),
        "descendente": round(min(topo("g")[1], topo("p")[1])),
        "avanco": adv,
    }

m = {}
# Playwrite BR (cursiva): mantém o eixo de peso 100-400
f = TTFont(os.path.join(origem, "PlaywriteBR-wght.ttf")); m["cursiva"] = metricas(f)
subconjunto(f, LATIN, os.path.join(destino, "playwrite-br.woff2"))
# Só as letras da marca, para o logotipo (arquivo minúsculo carregado em todas as páginas)
f = TTFont(os.path.join(origem, "PlaywriteBR-wght.ttf"))
f = instancer.instantiateVariableFont(f, {"wght": 400})
subconjunto(f, [ord(c) for c in "Imprime Aí"], os.path.join(destino, "playwrite-br-logo.woff2"))
# Raleway Dots (bastão pontilhado)
f = TTFont(os.path.join(origem, "RalewayDots-Regular.ttf")); m["bastao"] = metricas(f)
subconjunto(f, LATIN, os.path.join(destino, "raleway-dots.woff2"))
# Fredoka (títulos da interface): largura fixa em 100, peso 400-700
f = TTFont(os.path.join(origem, "Fredoka-wdth-wght.ttf"))
f = instancer.instantiateVariableFont(f, {"wdth": 100, "wght": (400, 700)})
tmp = os.path.join(destino, "_fredoka-tmp.ttf"); f.save(tmp); f = TTFont(tmp)  # regrava antes de cortar (evita erro do gvar)
subconjunto(f, LATIN, os.path.join(destino, "fredoka.woff2")); os.remove(tmp)

with open(os.path.join(destino, "metricas.json"), "w", encoding="utf-8") as fp:
    json.dump(m, fp, ensure_ascii=False, separators=(",", ":"))
print("metricas.json ok", {k: {x: v[x] for x in v if x != "avanco"} for k, v in m.items()})
