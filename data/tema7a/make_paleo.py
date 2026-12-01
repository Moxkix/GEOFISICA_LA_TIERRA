"""Tema 7a · Deriva continental: reconstrucciones con el modelo de placas de Merdith y otros (2021, Earth-Science
Reviews 214, 103477; marco de referencia paleomagnético; CC BY 4.0), en la copia del repositorio
github.com/GPlates/gplates-web-service (django/GWS/data/deprecated/MODELS/MERDITH2021), con pygplates 1.0.
En vez de guardar cada fotograma, se guardan las costas actuales (simplificadas) con su placa y la rotación de
cada placa cada 10 Ma como cuaternión unitario: el navegador gira los puntos (y los interpola entre fotogramas).
· Costas: shapes_coastlines_Merdith_et_al_v2 (cada anillo con su placa y su intervalo de validez).
· Municipios: placa de cada municipio según los polígonos estáticos del modelo (paleolatitud).
· Pruebas de Wegener (localidades representativas de fósiles y de depósitos glaciares), cordilleras
  caledonianas y etiquetas de los continentes.
· La placa 302 (Báltica, Europa estable) sirve de referencia fija para la rotación de Iberia.
Salida: paleo.json"""
import json, math, sys, pathlib
import numpy as np
import pygplates
from shapely.geometry import LineString
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tema4'))
from gt4 import pack, size_kb

M = pathlib.Path('/home/claude/dl/gplates-web-service/django/GWS/data/deprecated/MODELS/MERDITH2021')
ROT = pygplates.RotationModel(str(M / '1000_0_rotfile_Merdith_et_al.rot'))
COAST = pygplates.FeatureCollection(str(M / 'shapes_coastlines_Merdith_et_al_v2.gpmlz'))
STATIC = pygplates.FeatureCollection(str(M / 'shapes_static_polygons_Merdith_et_al.gpmlz'))
PART = pygplates.PlatePartitioner(STATIC, ROT)
TMAX, DT = 540, 10
TIMES = list(range(0, TMAX + 1, DT))
TOL, MINAREA = 0.12, 0.08

def plate_of(lat, lon):
    r = PART.partition_point(pygplates.PointOnSphere(lat, lon))
    if r is None:
        return None, None
    f = r.get_feature()
    return f.get_reconstruction_plate_id(), f.get_valid_time()[0]

def unwrap(lons):
    out = [lons[0]]
    for x in lons[1:]:
        d = x - out[-1]
        d -= 360 * round(d / 360)
        out.append(out[-1] + d)
    return out

# ---------- costas actuales ----------
rings = []
for f in COAST:
    pid = f.get_reconstruction_plate_id(); b, e = f.get_valid_time()
    b = 9999 if b == float('inf') else b; e = -1 if e == float('-inf') else e
    for g in f.get_geometries():
        if not isinstance(g, pygplates.PolygonOnSphere):
            continue
        ll = g.to_lat_lon_list()
        lats = [p[0] for p in ll]; lons = unwrap([p[1] for p in ll])
        if abs(g.get_area()) * (180 / math.pi) ** 2 < MINAREA:
            continue
        ls = LineString(list(zip(lons, lats)) + [(lons[0], lats[0])]).simplify(TOL)
        c = list(ls.coords)[:-1]
        if len(c) < 3:
            continue
        rings.append((pid, b, e, c))
print(len(rings), 'anillos,', sum(len(r[3]) for r in rings), 'puntos')

# ---------- municipios ----------
MUN = json.load(open(pathlib.Path(__file__).resolve().parents[1] / 'mun.json'))
mp = [plate_of(la, lo) for _, _, la, lo, _ in MUN['m']]

# ---------- pruebas, cordilleras, etiquetas ----------
EV = [  # tipo, nombre, lat, lon (actuales)
    ('meso', 'Mesosaurus · Fm. Irati (Brasil)', -25.9, -50.4), ('meso', 'Mesosaurus · Uruguay', -32.3, -54.2),
    ('meso', 'Mesosaurus · Keetmanshoop (Namibia)', -26.6, 18.1), ('meso', 'Mesosaurus · Karoo (Sudáfrica)', -32.0, 20.5),
    ('glos', 'Glossopteris · cuenca del Paraná (Brasil)', -28.5, -49.5), ('glos', 'Glossopteris · San Luis (Argentina)', -32.3, -65.4),
    ('glos', 'Glossopteris · KwaZulu-Natal (Sudáfrica)', -27.8, 30.8), ('glos', 'Glossopteris · Raniganj (India)', 23.6, 87.1),
    ('glos', 'Glossopteris · montes Transantárticos', -84.7, 165.5), ('glos', 'Glossopteris · cuenca de Sídney (Australia)', -32.9, 151.7),
    ('glos', 'Glossopteris · cuenca de Bowen (Australia)', -23.5, 148.2), ('glos', 'Glossopteris · Sakoa (Madagascar)', -23.8, 44.7),
    ('lyst', 'Lystrosaurus · Karoo (Sudáfrica)', -32.0, 25.5), ('lyst', 'Lystrosaurus · Panchet (India)', 23.7, 86.8),
    ('lyst', 'Lystrosaurus · Coalsack Bluff (Antártida)', -84.2, 162.4), ('lyst', 'Lystrosaurus · Xinjiang (China)', 44.0, 89.0),
    ('lyst', 'Lystrosaurus · Viázniki (Rusia)', 56.2, 42.2),
    ('cyno', 'Cynognathus · Burgersdorp (Sudáfrica)', -31.0, 26.3), ('cyno', 'Cynognathus · Mendoza (Argentina)', -34.9, -68.4),
    ('cyno', 'Cynognathus · montes Transantárticos', -84.4, 164.2),
    ('glac', 'Tillitas de Dwyka (Sudáfrica)', -28.5, 24.5), ('glac', 'Grupo Itararé (Brasil)', -24.0, -49.5),
    ('glac', 'Fm. Talchir (India)', 21.0, 84.9), ('glac', 'Grupo Lyons (Australia occidental)', -24.5, 115.5),
    ('glac', 'Fm. Pagoda (Antártida)', -85.0, 170.0), ('glac', 'Fm. Sauce Grande (Argentina)', -38.0, -61.8),
    ('glac', 'Tillitas de las Malvinas', -51.7, -59.5), ('glac', 'Fm. Al Khlata (Omán)', 19.5, 56.5),
]
BELTS = [
    ('Apalaches', [(33.5, -86.8), (36.5, -81.5), (40.5, -76.0), (43.5, -72.5), (46.5, -68.5), (48.5, -61.5), (49.5, -56.0)]),
    ('Caledonias británicas', [(53.0, -4.0), (55.5, -5.5), (57.5, -4.5), (58.6, -4.0)]),
    ('Caledonias escandinavas', [(59.0, 6.0), (62.0, 8.5), (65.5, 13.5), (68.5, 17.5), (70.5, 23.0)]),
    ('Caledonias de Groenlandia', [(70.0, -25.0), (73.5, -24.0), (77.0, -20.0), (80.0, -18.0)]),
]
LAB = [('América del Norte', 45, -100), ('Sudamérica', -12, -58), ('África', 5, 20), ('Europa', 52, 20), ('Asia', 58, 100),
       ('India', 21, 78), ('Australia', -25, 134), ('Antártida', -80, 30), ('Arabia', 24, 45)]
def pt(lat, lon):
    p, b = plate_of(lat, lon)
    return [round(lat, 2), round(lon, 2), p, b]
ev = [[k, n] + pt(la, lo) for k, n, la, lo in EV]
belts = [[n, [pt(la, lo) for la, lo in pts]] for n, pts in BELTS]
labs = [[n] + pt(la, lo) for n, la, lo in LAB]

# ---------- tabla de rotaciones ----------
PIDS = sorted({r[0] for r in rings} | {p for p, _ in mp if p is not None} | {e[4] for e in ev} | {q[2] for b in belts for q in b[1]} | {l[3] for l in labs} | {302})
PI = {p: i for i, p in enumerate(PIDS)}
Q = np.zeros((4, len(PIDS), len(TIMES)))
for i, p in enumerate(PIDS):
    prev = None
    for j, t in enumerate(TIMES):
        la, lo, ang = ROT.get_rotation(float(t), p).get_lat_lon_euler_pole_and_angle_degrees()
        a = math.radians(ang) / 2; L, O = math.radians(la), math.radians(lo)
        q = np.array([math.cos(a), math.sin(a) * math.cos(L) * math.cos(O), math.sin(a) * math.cos(L) * math.sin(O), math.sin(a) * math.sin(L)])
        if prev is not None and q @ prev < 0:
            q = -q  # mismo hemisferio que el anterior (interpolación suave)
        Q[:, i, j] = q; prev = q
print(len(PIDS), 'placas en la tabla de rotaciones')
qz = pack([Q[k].ravel() for k in range(4)], 'i16', 0, 1 / 32767)
print('rotaciones', round(size_kb(qz), 1), 'KB')

xs = np.concatenate([[p[0] for p in r[3]] for r in rings]); ys = np.concatenate([[p[1] for p in r[3]] for r in rings])
cz = pack([xs, ys], 'i16', 0, 0.02)
print('costas', round(size_kb(cz), 1), 'KB')
out = {'times': TIMES, 'pids': PIDS, 'q': qz,
       'rings': {'n': [len(r[3]) for r in rings], 'p': [PI[r[0]] for r in rings], 'b': [round(r[1]) for r in rings], 'e': [round(r[2]) for r in rings], 'z': cz},
       'muni': [PI[p] if p is not None else -1 for p, _ in mp], 'mbeg': {str(i): b for i, (p, b) in enumerate(mp) if p is not None and b < TMAX},
       'eu': PI[302],
       'ev': [[k, n, la, lo, PI[p], b] for k, n, la, lo, p, b in ev],
       'belts': [[n, [[la, lo, PI[p], b] for la, lo, p, b in pts]] for n, pts in belts],
       'labs': [[n, la, lo, PI[p], b] for n, la, lo, p, b in labs]}
print('placas de municipios:', sorted({(p, b) for p, b in mp if p}, key=str))
json.dump(out, open('paleo.json', 'w'), separators=(',', ':'))
print('paleo.json', round(pathlib.Path('paleo.json').stat().st_size / 1024), 'KB')
