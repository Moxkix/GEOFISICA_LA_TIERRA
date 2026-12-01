"""Tema 7a · Terremotos de magnitud 5,5 o más desde 1973 (el catálogo de magnitud 5 o más se guarda aparte para los perfiles) (catálogo ComCat del USGS, dominio público).
Entrada: los CSV descargados de earthquake.usgs.gov/fdsnws/event/1/query (format=csv, minmagnitude=5), en
el directorio que se pasa como argumento. Salida: sismos.json (latitud, longitud, profundidad, magnitud y año)."""
import csv, json, sys, pathlib
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tema4'))
from gt4 import pack, size_kb

src = pathlib.Path(sys.argv[1])
seen = set(); rows = []
for f in sorted(src.glob('*.csv')):
    with open(f, newline='', encoding='utf-8') as fh:
        r = csv.DictReader(fh)
        if 'latitude' not in (r.fieldnames or []):
            continue
        for d in r:
            if d.get('type', 'earthquake') != 'earthquake' or d['id'] in seen:
                continue
            seen.add(d['id'])
            try:
                rows.append((float(d['latitude']), float(d['longitude']), max(0.0, float(d['depth'] or 0)), float(d['mag']), int(d['time'][:4])))
            except ValueError:
                pass
rows.sort(key=lambda x: (x[3], x[1]))  # de menor a mayor magnitud (las grandes se dibujan encima) y por longitud
ALL = np.array(rows)
np.save('/tmp/claude-0/-home-claude/6fa89cc7-de26-5d00-a97a-e9d664931f7c/scratchpad/sismos.npy', ALL)  # catálogo completo para los perfiles
MINMAG = 5.5  # en el mapa mundial basta con magnitud 5,5 o más: aligera el hub sin perder el dibujo de los bordes
A = ALL[ALL[:, 3] >= MINMAG - 1e-9]
print(len(A), 'terremotos;', 'años', int(A[:, 4].min()), '-', int(A[:, 4].max()), '; M máx', A[:, 3].max(), '; prof. máx', A[:, 2].max())
for lim in (70, 300):
    print(f'  más profundos de {lim} km:', int((A[:, 2] > lim).sum()))
out = {'n': len(A), 'lat': pack(A[:, 0], 'i16', 0, 0.05), 'lon': pack(A[:, 1], 'i16', 0, 0.05), 'dep': pack(A[:, 2], 'i16', 0, 1),
       'mag': pack(A[:, 3], 'lin', 5.4, 9.6, step=0.1), 'yr': pack(A[:, 4] - 1900, 'lin', 0, 254, step=1)}
for k in ('lat', 'lon', 'dep', 'mag', 'yr'):
    print(k, round(size_kb(out[k]), 1), 'KB')
json.dump(out, open(pathlib.Path(__file__).parent / 'sismos.json', 'w'), separators=(',', ':'))
