"""Tema 7a · Edad del fondo oceánico (Seton y otros, 2020, «age.2020.1.GTS2012.6m.nc», EarthByte, CC BY 4.0)
y profundidad (ETOPO1, Amante y Eakins, 2009, media de 5' exportada con gee/tema7_etopo.js).
Uso: python3 -I make_edad.py age.2020.1.GTS2012.6m.nc etopo_mundo_5min.tif
Salida: edad.json con
  g    rejilla de 0,5°; a: edad (Ma); d: altitud del fondo (m, negativa)
  p99  percentil 99 de la edad, ponderado por superficie
  prof perfiles a través de cuatro dorsales: puntos, distancia al eje (km), edad, semivelocidades ajustadas
  dva  profundidad (m, positiva) frente a la edad: percentiles 25, 50 y 75 por intervalos de 1 Ma."""
import json, sys, pathlib
import numpy as np
import netCDF4, rasterio
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tema4'))
from gt4 import pack, size_kb

nc = netCDF4.Dataset(sys.argv[1])
LON = np.array(nc['lon'][:]); LAT = np.array(nc['lat'][:]); AGE = np.ma.filled(nc['z'][:], np.nan).astype('float64')  # lat ascendente
assert LAT[0] < LAT[-1]
r = rasterio.open(sys.argv[2]); E = r.read(1).astype('float64')  # SUP: superficie (en el mar, el fondo)
def ageat(lat, lon):
    i = np.clip(np.round((lon - LON[0]) / 0.1).astype(int), 0, len(LON) - 1); j = np.clip(np.round((lat - LAT[0]) / 0.1).astype(int), 0, len(LAT) - 1)
    return AGE[j, i]
def elevat(lat, lon):
    c = np.clip(np.floor((lon + 180) * 12).astype(int), 0, E.shape[1] - 1); rr = np.clip(np.floor((90 - lat) * 12).astype(int), 0, E.shape[0] - 1)
    return E[rr, c]

# ---------- rejilla de 0,5° para el mapa ----------
la5 = 90 - 0.25 - 0.5 * np.arange(360); lo5 = -180 + 0.25 + 0.5 * np.arange(720)
LO5, LA5 = np.meshgrid(lo5, la5)
# edad: mediana de las 25 celdas de 0,1° de cada celda de 0,5° (sin dato si faltan más de la mitad)
stack = np.stack([ageat(LA5 + dy, LO5 + dx) for dy in (-0.2, -0.1, 0, 0.1, 0.2) for dx in (-0.2, -0.1, 0, 0.1, 0.2)])
ok = np.isfinite(stack).sum(0) >= 13
with np.errstate(all='ignore'):
    import warnings; warnings.simplefilter('ignore')
    a5 = np.where(ok, np.nanmedian(np.where(np.isfinite(stack), stack, np.nan), axis=0), np.nan)
d5 = np.where(ok, np.nanmean(np.stack([elevat(LA5 + dy, LO5 + dx) for dy in (-0.2, 0, 0.2) for dx in (-0.2, 0, 0.2)]), axis=0), np.nan)
w5 = np.cos(np.radians(LA5))
v = a5[ok]; ww = w5[ok]; o = np.argsort(v); c = np.cumsum(ww[o]) / ww.sum()
p99 = float(v[o][np.searchsorted(c, 0.99)]); amax = float(np.nanmax(AGE))
print('edad: p99', round(p99, 1), 'Ma; máx', round(amax, 1), 'Ma; media', round(float((v * ww).sum() / ww.sum()), 1), 'Ma')

# ---------- perfiles a través de dorsales ----------
def line(p0, p1, n):
    t = np.linspace(0, 1, n); return p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t
def hav(la1, lo1, la2, lo2):
    a = np.sin(np.radians(la2 - la1) / 2) ** 2 + np.cos(np.radians(la1)) * np.cos(np.radians(la2)) * np.sin(np.radians(lo2 - lo1) / 2) ** 2
    return 2 * 6371 * np.arcsin(np.sqrt(a))
P = [('Atlántico Norte, 26° N', (26, -77), (26, -14.5), 'Dorsal lenta. Las semivelocidades del Atlántico son de 1 a 2 cm/año.'),
     ('Atlántico Sur, 30° S', (-30, -49), (-30, 16), 'Sudamérica y África se separan desde el Cretácico inferior: el fondo más antiguo, junto a los continentes, tiene unos 130 Ma.'),
     ('Pacífico oriental, 15° S', (-15, -150), (-15, -76), 'Dorsal rápida. Al este, la placa de Nazca es joven porque subduce bajo Sudamérica.'),
     ('Índico, 100° E', (-18, 100), (-64, 100), 'Australia se separa de la Antártida: la dorsal está a unos 50° S.')]
prof = []
for n, p0, p1, note in P:
    la, lo = line(p0, p1, 1201); ag = ageat(la, lo)
    cum = np.concatenate([[0], np.cumsum(hav(la[:-1], lo[:-1], la[1:], lo[1:]))])
    k0 = int(np.nanargmin(np.where(np.isfinite(ag), ag, np.inf)))  # eje: edad mínima
    dist = cum - cum[k0]
    fin = np.isfinite(ag); i0, i1 = np.argmax(fin), len(fin) - 1 - np.argmax(fin[::-1])  # recorta los extremos sin dato (continentes)
    la, lo, ag, dist = la[i0:i1 + 1], lo[i0:i1 + 1], ag[i0:i1 + 1], dist[i0:i1 + 1]
    def half(side):
        # desde el eje hacia fuera, hasta la primera celda de más de 10 Ma (evita saltos de dorsales fósiles y fallas transformantes)
        idx = np.where(np.sign(dist) == side)[0]; idx = idx if side > 0 else idx[::-1]
        sel = []
        for i in idx:
            if not np.isfinite(ag[i]) or ag[i] > 10: break
            if ag[i] > 0.3: sel.append(i)
        x, y = np.abs(dist[sel]), ag[sel]
        return float((x * y).sum() / (y * y).sum()) / 10  # km/Ma = mm/año → cm/año
    vL, vR = half(-1), half(1)
    st = max(1, len(la) // 300)
    pts = [[round(float(a), 2), round(float(b), 2)] for a, b in zip(la[::st], lo[::st])]
    mx = [float(np.nanmax(ag[dist < 0])), float(np.nanmax(ag[dist > 0]))]
    print(f'{n}: eje en {la[k0 - i0]:.1f}, {lo[k0 - i0]:.1f}; semivelocidades {vL:.2f} y {vR:.2f} cm/año; edad máx. {mx[0]:.0f} y {mx[1]:.0f} Ma')
    prof.append({'n': n, 'pts': pts, 'dist': [round(float(x)) for x in dist[::st]], 'age': [None if not np.isfinite(x) else round(float(x), 1) for x in ag[::st]],
                 'vL': round(vL, 2), 'vR': round(vR, 2), 'note': note + f' El fondo más antiguo del corte tiene {mx[0]:.0f} Ma a un lado y {mx[1]:.0f} Ma al otro.'})

# ---------- profundidad frente a edad (celdas de 0,1° con fondo de más de 1000 m) ----------
LO1, LA1 = np.meshgrid(LON, LAT)
dep = -elevat(LA1, LO1)
m = np.isfinite(AGE) & (dep > 1000)
A1, D1, W1 = AGE[m], dep[m], np.cos(np.radians(LA1[m]))
dva = []
for a0 in range(0, 181):
    s = (A1 >= a0) & (A1 < a0 + 1)
    if s.sum() < 200:
        continue
    o = np.argsort(D1[s]); cw = np.cumsum(W1[s][o]); cw /= cw[-1]; dd = D1[s][o]
    dva.append([a0 + 0.5] + [int(round(float(dd[np.searchsorted(cw, q)]))) for q in (0.25, 0.5, 0.75)])
print('profundidad mediana a 0-1, 20, 50, 100, 150 Ma:', [r[2] for r in dva if r[0] in (0.5, 20.5, 50.5, 100.5, 150.5)])

out = {'g': {'nx': 720, 'ny': 360, 'lon0': -180, 'lat0': 90, 'res': 0.5},
       'a': pack(a5, 'lin', 0, 300, step=1.2), 'd': pack(d5, 'lin', -11000, 0, step=100),
       'p99': round(p99, 1), 'amax': round(amax, 1), 'prof': prof, 'dva': dva}
print('a', round(size_kb(out['a']), 1), 'KB; d', round(size_kb(out['d']), 1), 'KB')
json.dump(out, open(pathlib.Path(__file__).parent / 'edad.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('edad.json', round((pathlib.Path(__file__).parent / 'edad.json').stat().st_size / 1024), 'KB')
