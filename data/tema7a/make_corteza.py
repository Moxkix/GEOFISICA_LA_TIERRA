"""Tema 7a · Corteza: espesor de la corteza, profundidad del Moho y altitud de la superficie sólida en la
rejilla de 1° de CRUST1.0 (Laske y otros, 2013; copia en github.com/jrleeman/Crust1.0).
crust1.bnds: 9 límites por celda (km, positivos hacia arriba): techo del agua, techo del hielo, techo de los
sedimentos (3 capas), techo de la corteza superior, media e inferior y Moho; celdas de 89,5° N a 89,5° S y,
en cada fila, de 179,5° O a 179,5° E. Salida: corteza.json (rejillas empaquetadas para T4.unz)."""
import json, sys, pathlib
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tema4'))
from gt4 import pack, size_kb

B = np.loadtxt('/home/claude/dl/crust1/model/crust1.bnds').reshape(180, 360, 9)
water_top, ice_top, sed_top, moho = B[..., 0], B[..., 1], B[..., 2], B[..., 8]
solid = np.where(B[..., 2] < B[..., 1], B[..., 2], B[..., 1])  # superficie sólida (bajo el hielo)
surf = ice_top  # superficie (agua: fondo; hielo: techo del hielo)
thick = sed_top - moho            # espesor de la corteza con los sedimentos, sin agua ni hielo
mohod = -moho                     # profundidad del Moho bajo el nivel del mar (km)
ocean = water_top - ice_top > 0.05  # hay columna de agua
print('Espesor de la corteza: mín', thick.min(), 'máx', thick.max())
lat = 89.5 - np.arange(180)
w = np.cos(np.radians(lat))[:, None] * np.ones((1, 360))
for nm, m in [('océanos', ocean), ('continentes', ~ocean)]:
    v = thick[m]; ww = w[m]; o = np.argsort(v); c = np.cumsum(ww[o]) / ww.sum()
    print(nm, 'mediana', round(float(v[o][np.searchsorted(c, 0.5)]), 1), 'km; media', round(float((v * ww).sum() / ww.sum()), 1))
out = {
    'g': {'nx': 360, 'ny': 180, 'lon0': -180, 'lat0': 90, 'res': 1},
    'th': pack(thick, 'lin', 0, 80, step=0.5),
    'mo': pack(mohod, 'lin', 0, 80, step=0.5),
    'el': pack(surf, 'lin', -11, 6.8, step=0.07),
    'oc': pack(ocean.astype(float), 'lin', 0, 1, step=1),
}
# curva hipsométrica provisional (se sustituye por la de ETOPO en make_relieve.py si existe)
edges = np.arange(-11000, 9001, 100)
h, _ = np.histogram(surf.ravel() * 1000, bins=edges, weights=w.ravel())
out['hyp'] = {'e0': -11000, 'de': 100, 'f': [round(float(x), 5) for x in h / h.sum()], 'src': 'CRUST1.0 (1°)'}
for k in ('th', 'mo', 'el', 'oc'):
    print(k, round(size_kb(out[k]), 1), 'KB')
json.dump(out, open('corteza.json', 'w'), separators=(',', ':'))
