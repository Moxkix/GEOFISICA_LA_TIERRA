"""Tema 7a · Relieve: curva hipsométrica y cortes a través de bordes de placa.
Relieve: ETOPO1 (Amante y Eakins, 2009), media de 5' exportada con gee/tema7_etopo.js (banda SUP: superficie del hielo).
Terremotos: ComCat del USGS, magnitud 5 o más desde 1973 (sismos.npy, generado por make_sismos.py).
Volcanes: Global Volcanism Program (Smithsonian), volcanes del Holoceno. Bordes: PB2002_steps (Bird, 2003).
Uso: python3 -I make_relieve.py etopo_mundo_5min.tif sismos.npy Smithsonian_VOTW_Holocene_Volcanoes.csv carpeta_PB2002
Salida: relieve.json = {hyp: {e0, de, f, src}, prof: [...]}."""
import csv, json, sys, pathlib
import numpy as np
import rasterio, shapefile

R = 6371.0
E = rasterio.open(sys.argv[1]).read(1).astype('float64')
Q = np.load(sys.argv[2])  # lat, lon, profundidad, magnitud, año
V = np.array([[float(r['Latitude']), float(r['Longitude'])] for r in csv.DictReader(open(sys.argv[3], newline='', encoding='utf-8'))])
ST = shapefile.Reader(str(pathlib.Path(sys.argv[4]) / 'PB2002_steps'))
STEPS = [(r['STARTLAT'], r['STARTLONG'], r['FINALLAT'], r['FINALLONG'], r['STEPCLASS']) for r in ST.records()]

def elev(lat, lon):
    c = np.clip(np.floor((((lon + 180) % 360)) * 12).astype(int), 0, E.shape[1] - 1); rr = np.clip(np.floor((90 - lat) * 12).astype(int), 0, E.shape[0] - 1)
    return E[rr, c]

# ---------- curva hipsométrica (ponderada por la superficie de cada celda) ----------
lat_c = 90 - (np.arange(E.shape[0]) + 0.5) / 12
w = np.repeat(np.cos(np.radians(np.clip(lat_c, -90, 90)))[:, None], E.shape[1], axis=1)
Ev, wv = E[:2160, :4320].ravel(), w[:2160, :4320].ravel()
edges = np.arange(-11000, 9001, 100)
h, _ = np.histogram(Ev, bins=edges, weights=wv)
f = h / h.sum()
above0 = float(wv[Ev > 0].sum() / wv.sum())
print('tierras emergidas (superficie > 0 m):', round(100 * above0, 1), '%; altitud media', round(float((Ev * wv).sum() / wv.sum())), 'm')
hyp = {'e0': -11000, 'de': 100, 'f': [round(float(x), 6) for x in f], 'src': "ETOPO1 cada 5' (unos 9 km)"}

# ---------- cortes ----------
def xyz(lat, lon):
    la, lo = np.radians(lat), np.radians(lon); return np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])
def ll(v):
    return float(np.degrees(np.arcsin(np.clip(v[2], -1, 1)))), float(np.degrees(np.arctan2(v[1], v[0])))
def profile(a, c, step_km=9.0):
    A, C = xyz(*a), xyz(*c); om = np.arccos(np.clip(A @ C, -1, 1)); L = om * R; n = int(L / step_km) + 1
    t = np.linspace(0, 1, n); P = [(np.sin((1 - s) * om) * A + np.sin(s * om) * C) / np.sin(om) for s in t]
    pts = np.array([ll(p) for p in P]); return pts, t * L, A, C, L
def along_cross(A, C, L, lat, lon):
    nrm = np.cross(A, C); nrm /= np.linalg.norm(nrm)
    X = np.stack([np.cos(np.radians(lat)) * np.cos(np.radians(lon)), np.cos(np.radians(lat)) * np.sin(np.radians(lon)), np.sin(np.radians(lat))], -1)
    xt = np.arcsin(np.clip(X @ nrm, -1, 1)) * R  # distancia al plano del círculo máximo
    proj = X - np.outer(X @ nrm, nrm); proj /= np.linalg.norm(proj, axis=1)[:, None]
    ang = np.arctan2(np.cross(A, proj) @ nrm, proj @ A)
    return ang * R, xt
def crossings(pts, d):
    out = []
    lo = pts[:, 1].copy(); ref = lo[0]; lo = (lo - ref + 540) % 360 - 180  # longitudes continuas respecto al origen
    seg = np.stack([pts[:-1, 0], lo[:-1], pts[1:, 0], lo[1:]], 1)
    for (y1, x1, y2, x2, cl) in STEPS:
        x1 = (x1 - ref + 540) % 360 - 180; x2 = (x2 - ref + 540) % 360 - 180
        if abs(x2 - x1) > 180: continue
        for i, (a1, b1, a2, b2) in enumerate(seg):
            den = (b2 - b1) * (y2 - y1) - (a2 - a1) * (x2 - x1)
            if abs(den) < 1e-12: continue
            s = ((x1 - b1) * (y2 - y1) - (y1 - a1) * (x2 - x1)) / den; u = ((x1 - b1) * (a2 - a1) - (y1 - a1) * (b2 - b1)) / den
            if 0 <= s <= 1 and 0 <= u <= 1:
                out.append([round(float(d[i] + s * (d[i + 1] - d[i]))), cl])
    out.sort(); res = []
    for x in out:  # quita duplicados (dos tramos que se tocan en el mismo punto)
        if not res or abs(x[0] - res[-1][0]) > 25: res.append(x)
    return res

PR = [
    ('Dorsal Mesoatlántica, 26° N', 'dorsal', (26, -62), (26, -28), 'Oeste', 'Este', 50,
     'Dorsal lenta: el eje tiene un valle central de 1 a 2 km de hondo entre dos alineaciones montañosas, y el relieve es abrupto. Los terremotos son pequeños y superficiales. A ambos lados, el fondo se hunde a medida que envejece.'),
    ('Dorsal del Pacífico oriental, 15° S', 'dorsal', (-15, -135), (-15, -95), 'Oeste', 'Este', 50,
     'Dorsal rápida (unos 15 cm/año en total): en lugar de un valle, un abombamiento suave en el eje, y flancos de pendiente muy suave, porque a igual distancia el fondo es mucho más joven que en el Atlántico.'),
    ('Rift de África oriental, 1° S', 'rift', (-1, 28.5), (-1, 42), 'Oeste', 'Este', 50,
     'El continente se estira y se rompe en fosas limitadas por fallas normales: la rama occidental, con los lagos Eduardo y Kivu y el volcán Nyiragongo, y la oriental o de Kenia, junto al monte Kenia. Entre ambas, la meseta del lago Victoria. Los terremotos son superficiales.'),
    ('Andes, 21° S', 'suboc', (-21, -78), (-21, -58), 'Oeste', 'Este', 700,
     'La placa de Nazca se hunde bajo Sudamérica: fosa de Atacama, de unos 7000 m en este corte, y los Andes con el Altiplano a casi 4000 m y los volcanes a unos 250-300 km de la fosa. Los terremotos dibujan el plano de Wadati-Benioff, que baja hacia el este hasta más de 500 km.'),
    ('Fosa de Tonga, 20° S', 'suboo', (-20, -168), (-20, 178), 'Este', 'Oeste', 700,
     'La placa Pacífica se hunde bajo la de Tonga: fosa de unos 9000 m en este corte (casi 11 000 m en su punto más hondo, que la media de 5 minutos suaviza), arco de islas volcánicas y, detrás, la cuenca de Lau, que se abre. Es el plano de Wadati-Benioff más activo del mundo: hay terremotos hasta unos 700 km de profundidad.'),
    ('Himalaya y Tíbet, 86-88° E', 'col', (24, 86), (38, 88), 'Sur', 'Norte', 200,
     'India choca con Eurasia y ninguna de las dos se hunde del todo: la corteza se engruesa hasta unos 70 km y levanta el Himalaya y la meseta del Tíbet, a unos 5000 m. No hay volcanes activos, y los terremotos son superficiales o intermedios.'),
    ('Arco de Gibraltar', 'col', (36.3, -12), (37.3, -1.5), 'Oeste', 'Este', 700,
     'Entre África y la Península la convergencia es lenta (unos 5 mm/año) y el límite es difuso. Bajo el mar de Alborán y las Béticas queda un fragmento de litosfera oceánica que se hundió en una subducción casi detenida: por eso hay terremotos a más de 600 km bajo Granada, algo excepcional en Europa.'),
]
prof = []
for n, k, a, c, w_, e_, zmax, t in PR:
    pts, d, A, C, L = profile(a, c)
    z = elev(pts[:, 0], pts[:, 1])
    al, xt = along_cross(A, C, L, Q[:, 0], Q[:, 1])
    mq = (np.abs(xt) < 150) & (al >= 0) & (al <= L)
    q = [[round(float(x)), round(float(dd)), round(float(m), 1)] for x, dd, m in zip(al[mq], Q[mq, 2], Q[mq, 3])]
    av, xv = along_cross(A, C, L, V[:, 0], V[:, 1]); mv = (np.abs(xv) < 75) & (av >= 0) & (av <= L)
    b = crossings(pts, d)
    st = max(1, len(pts) // 180)
    line = [[round(float(la), 2), round(float(lo), 2)] for la, lo in pts[::st]]
    print(f'{n}: {L:.0f} km, {len(pts)} puntos; altitud {z.min():.0f} a {z.max():.0f} m; {mq.sum()} terremotos (prof. máx {Q[mq, 2].max() if mq.any() else 0:.0f} km); {mv.sum()} volcanes; bordes {b}')
    prof.append({'n': n, 'k': k, 't': t, 'd': [round(float(x)) for x in d], 'z': [int(x) for x in z], 'q': q, 'v': [[round(float(x))] for x in av[mv]], 'b': b,
                 'line': line, 'a': list(a), 'c': list(c), 'w': w_, 'e': e_, 'zmax': zmax})
out = {'hyp': hyp, 'prof': prof}
p = pathlib.Path(__file__).parent / 'relieve.json'
json.dump(out, open(p, 'w'), separators=(',', ':'), ensure_ascii=False)
print('relieve.json', round(p.stat().st_size / 1024), 'KB')
