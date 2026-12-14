"""Tema 8 · Grandes unidades estructurales de los continentes a partir de las provincias geológicas
de Hasterok y otros (2022), «New maps of global geologic provinces and tectonic plates», Earth-Science Reviews 231, 104069
(repositorio github.com/dhasterok/global_tectonics, licencia CC BY 4.0).
Entrada: carpeta con global_gprv.shp. Salida: provincias.json (polígonos simplificados con la clase del manual)."""
import json, sys, pathlib
import shapefile
from shapely.geometry import shape, mapping
from shapely.validation import make_valid

src = pathlib.Path(sys.argv[1])
r = shapefile.Reader(str(src / 'global_gprv'), encoding='latin-1')
F = [f[0] for f in r.fields[1:]]
RECIENTE = {'Alpine-Himalayan', 'Cordilleran', 'Antilles', 'Afar'}
def clase(rec):
    t, o = rec['prov_type'], rec['lastorogen']
    if t == 'shield': return 'E'            # escudo: zócalo precámbrico aflorante
    if t == 'craton': return 'P'            # cratón con cobertera: plataforma
    if t in ('basin', 'foredeep basin'): return 'C'   # cuencas sedimentarias
    if t in ('wide rift', 'narrow rift'): return 'R'
    if t == 'magmatic province': return 'M'  # grandes provincias magmáticas (trapps)
    if t == 'volcanic arc': return 'V'
    if t in ('orogenic belt', 'accretionary complex', 'ophiolite complex'): return 'O' if o in RECIENTE else 'A'
    if t == 'passive margin': return 'S'
    return None                              # corteza oceánica y cuencas de tras-arco oceánicas
out = []; n = {}
for sr in r.iterShapeRecords():
    rec = dict(zip(F, sr.record)); k = clase(rec)
    if not k: continue
    g = make_valid(shape(sr.shape.__geo_interface__)).simplify(0.2, preserve_topology=True)
    if g.is_empty or g.area < 0.05: continue
    polys = [g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']
    for p in polys:
        if p.area < 0.05: continue
        ring = [round(v, 1) for xy in p.exterior.coords for v in xy]
        out.append([k, rec['prov_name'].strip(), rec['lastorogen'].strip(), ring])
        n[k] = n.get(k, 0) + 1
print(n, len(out))
dst = pathlib.Path(__file__).parent / 'provincias.json'
json.dump(out, open(dst, 'w'), separators=(',', ':'), ensure_ascii=False)
print(dst.name, round(dst.stat().st_size / 1024), 'KB')
