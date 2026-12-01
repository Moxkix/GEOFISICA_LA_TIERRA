"""Tema 7a · Interior de la Tierra: perfiles del PREM (Dziewonski y Anderson, 1981), presión y gravedad
integradas desde el propio modelo, geoterma aproximada y trayectorias de las ondas sísmicas calculadas con
TauP (ObsPy) en el PREM para un foco superficial. Salida: interior.json."""
import json, math, os
import numpy as np
import obspy
from obspy.taup import TauPyModel

D = os.path.join(os.path.dirname(obspy.__file__), 'taup', 'data', 'prem.nd')
rows = []
for ln in open(D):
    p = ln.split()
    if len(p) >= 4:
        try:
            rows.append([float(x) for x in p[:4]])
        except ValueError:
            pass
P = np.array(rows)  # profundidad, vp, vs, rho (con discontinuidades duplicadas)
R, G = 6371.0, 6.674e-11

# presión y gravedad: integración fina por capas (radio en m)
def interp(depth):
    out = []
    for z in depth:
        i = np.searchsorted(P[:, 0], z, side='right') - 1
        i = min(max(i, 0), len(P) - 2)
        z0, z1 = P[i, 0], P[i + 1, 0]
        t = 0 if z1 == z0 else (z - z0) / (z1 - z0)
        out.append(P[i, 1:] + t * (P[i + 1, 1:] - P[i, 1:]))
    return np.array(out)
zf = np.linspace(0, R, 63711)
rho_f = interp(zf)[:, 2] * 1000
r = (R - zf) * 1000
# masa encerrada desde el centro
rr = r[::-1]; rho_c = rho_f[::-1]
m = np.concatenate([[0], np.cumsum(4 * np.pi * ((rr[1:] + rr[:-1]) / 2) ** 2 * (rho_c[1:] + rho_c[:-1]) / 2 * np.diff(rr))])
g_c = np.where(rr > 0, G * m / np.maximum(rr, 1) ** 2, 0)
g = g_c[::-1]
dp = -np.diff(r) * (rho_f[1:] * g[1:] + rho_f[:-1] * g[:-1]) / 2  # dr < 0 al bajar
p = np.concatenate([[0], np.cumsum(dp)]) / 1e9  # GPa
M = m[-1]
print('Masa total', M, 'kg (5,97e24); g en superficie', g[0], '; presión en el centro', p[-1], 'GPa')

def at(z, arr):
    return float(np.interp(z, zf, arr))
prem = [[round(z, 1), round(vp, 3), round(vs, 3), round(rho, 3), round(at(z, p), 2), round(at(z, g), 2)] for z, vp, vs, rho in P]

# geoterma aproximada (°C) con su incertidumbre (±): litosfera continental conductiva, adiabata del manto
# (Katsura y otros, 2010: 1830 K a 410 km y 2010 K a 660 km), salto en la capa D'', límite núcleo-manto
# ≈ 4000 ± 500 K (Lay y otros, 2008), límite del núcleo interno ≈ 5400–6200 K (Anzellini y otros, 2013) y centro.
geo = [[0, 15, 0], [35, 550, 150], [100, 1300, 100], [220, 1400, 100], [410, 1560, 50], [660, 1740, 50],
       [1500, 1950, 200], [2700, 2300, 300], [2891, 3700, 500], [5150, 5300, 600], [6371, 5400, 600]]

# trayectorias (TauP, PREM, foco a 10 km)
model = TauPyModel('prem')
PH = ['P', 'Pdiff', 'PKP', 'PKIKP', 'S', 'Sdiff', 'SKS']
paths = {k: [] for k in PH}
tt = {k: [] for k in PH}
for d in np.arange(1, 180.1, 1.0):
    arr = model.get_ray_paths(source_depth_in_km=10, distance_in_degree=float(d), phase_list=PH)
    seen = set()
    for a in arr:
        if a.name not in PH:
            continue
        key = (a.name, round(a.time))
        if key in seen:
            continue
        seen.add(key)
        if not tt[a.name] or tt[a.name][-1][0] != round(float(d), 1):
            tt[a.name].append([round(float(d), 1), round(a.time / 60, 3)])
        step = 4 if a.name in ('P', 'S') else 3
        if int(d) % step == 0 and not any(x['d'] == round(float(d), 1) for x in paths[a.name]):
            pa = a.path
            pts = [[round(math.degrees(q['dist']), 2), round(float(q['depth']), 0)] for q in pa]
            # simplificación: una de cada k
            from shapely.geometry import LineString
            ls = LineString([(x * 50, y) for x, y in pts]).simplify(4)  # 1° ≈ 50 unidades: tolerancia ≈ 4 km
            pts = [[round(x / 50, 2), round(y)] for x, y in ls.coords]
            paths[a.name].append({'d': round(float(d), 1), 't': round(a.time / 60, 2), 'p': pts})
for k in PH:
    print(k, len(paths[k]), 'trayectorias;', 'distancias', tt[k][0][0] if tt[k] else None, '→', tt[k][-1][0] if tt[k] else None)

json.dump({'prem': prem, 'geo': geo, 'paths': paths, 'tt': tt}, open('interior.json', 'w'), separators=(',', ':'))
print(round(os.path.getsize('interior.json') / 1024), 'KB')
