"""Convierte t8_dem_sitios.csv (gee/tema8_relieves.js) en dem.json: por lugar, rejilla de 100 × 100
(media de 2 × 2 celdas del original de 200), cuantificada a 8 bits entre su mínimo y su máximo, en base64."""
import csv, json, os, sys, base64
import numpy as np
csv.field_size_limit(sys.maxsize)
H = os.path.dirname(os.path.abspath(__file__)); M = 100
out = {}
for r in csv.DictReader(open(os.path.join(H, 'raw', 't8_dem_sitios.csv'))):
    a = np.array(json.loads(r['z']), dtype='float64'); a[a <= -32000] = np.nan
    f = a.shape[0] // M; a = a[:M * f, :M * f].reshape(M, f, M, f); a = np.nanmean(a, axis=(1, 3))
    lo, hi = float(np.nanmin(a)), float(np.nanmax(a)); s = max(hi - lo, 1) / 254
    q = np.where(np.isfinite(a), np.round((a - lo) / s), 255).astype('uint8')
    out[r['sitio']] = {'n': M, 'km': float(r['km']), 'lat': float(r['lat']), 'lon': float(r['lon']), 'o': round(lo, 1), 's': round(s, 4),
                       'b': base64.b64encode(q.tobytes()).decode()}
    print(r['sitio'], a.shape, round(lo), round(hi))
json.dump(out, open(os.path.join(H, 'dem.json'), 'w'), separators=(',', ':'))
