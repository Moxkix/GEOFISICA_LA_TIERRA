"""Tema 7a · Placas: modelo PB2002 (Bird, 2003; ODC-By 1.0; copia en github.com/fraxen/tectonicplates).
· Rejilla de 0,5° con la placa de cada celda (a partir de PB2002_plates).
· Tramos de los límites (PB2002_steps): extremos, tipo, velocidad relativa y sus componentes.
· Polos de Euler de cada placa respecto a la placa Pacífica (PB2002_poles) y rotación de la Pacífica en el
  marco sin rotación neta NNR-NUVEL-1A (−63,0° N, 107,4° E, 0,641 °/Ma; DeMets y otros, 1994), para calcular
  velocidades absolutas en el navegador.
· Estadísticas por placa para la gráfica de las fuerzas motrices (velocidad frente a borde en subducción;
  cf. Forsyth y Uyeda, 1975). En los nombres de PB2002, «A\\B» = A subduce bajo B; «A/B» = B subduce bajo A.
Salida: placas.json"""
import json, sys, pathlib, math, collections
import numpy as np
import pandas as pd
import shapefile
from shapely.geometry import shape, Point
from shapely.prepared import prep
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tema4'))
from gt4 import pack, size_kb

SRC = pathlib.Path('/home/claude/dl/tectonicplates')
ES = dict(AF='Africana (Nubia)', AN='Antártica', SO='Somalí', IN='India', AU='Australiana', EU='Euroasiática', NA='Norteamericana',
          SA='Sudamericana', NZ='de Nazca', PA='Pacífica', AR='Arábiga', SU='de la Sonda', TI='de Timor', KE='de Kermadec', TO='de Tonga',
          NI="de Niuafo'ou", WL='de Woodlark', MO='de Maoke', SB='de Bismarck Sur', SS='del mar de Salomón', NB='de Bismarck Norte',
          NH='de las Nuevas Hébridas', CA='del Caribe', CO='de Cocos', OK='de Ojotsk', JF='de Juan de Fuca', AP='del Altiplano',
          ND='de los Andes del Norte', ON='de Okinawa', PS='Filipina', AM='del Amur', CL='de las Carolinas', MA='de las Marianas',
          FT='de Futuna', SC='de Scotia', SL='de las Shetland', AS='del Egeo', AT='de Anatolia', YA='del Yangtsé', BU='de Birmania',
          RI='de Rivera', BH='de Cabeza de Pájaro', MS='del mar de las Molucas', BS='del mar de Banda', MN='de Manus',
          CR='de Conway Reef', BR='de Balmoral Reef', EA='de Pascua', JZ='de Juan Fernández', GP='de Galápagos', SW='de las Sandwich',
          PM='de Panamá')
poles = pd.read_excel(SRC / 'PB2002_poles.xls', header=None, keep_default_na=False).iloc[1:53]
PO = {}
for _, r in poles.iterrows():
    PO[str(r[0])] = [float(r[3]), float(r[4]), float(r[5]), float(r[2])]
assert len(PO) == 52, len(PO)
CODES = sorted(PO, key=lambda c: -PO[c][3])  # de mayor a menor área
IDX = {c: i for i, c in enumerate(CODES)}

# ---- rejilla de placas (0,5°) ----
geoms = collections.defaultdict(list)
for sr in shapefile.Reader(str(SRC / 'PB2002_plates')).shapeRecords():
    geoms[sr.record['Code']].append(shape(sr.shape.__geo_interface__).buffer(0))
NX, NY, RES = 720, 360, 0.5
grid = np.full((NY, NX), 255, dtype=np.int32)
lats = 90 - (np.arange(NY) + 0.5) * RES
lons = -180 + (np.arange(NX) + 0.5) * RES
from shapely import contains_xy
for c, gs in geoms.items():
    for g in gs:
        LON, LAT = np.meshgrid(lons, lats)
        m = contains_xy(g, LON, LAT)
        grid[m & (grid == 255)] = IDX[c]
print('celdas sin placa:', int((grid == 255).sum()))
# rellena huecos con la vecina más próxima
from scipy import ndimage
if (grid == 255).any():
    idx = ndimage.distance_transform_edt(grid == 255, return_distances=False, return_indices=True)
    grid = grid[tuple(idx)]

# ---- velocidades NNR ----
def vec(lat, lon, w):
    la, lo = math.radians(lat), math.radians(lon)
    return np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)]) * w
PA_NNR = (-63.0, 107.4, 0.641)
W = {c: vec(*PO[c][:3]) + vec(*PA_NNR) for c in CODES}
def vel(c, lat, lon):  # mm/año (este, norte)
    w = W[c] * math.pi / 180 / 1e6  # rad/año
    la, lo = math.radians(lat), math.radians(lon)
    r = 6371e6 * np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)])  # mm
    v = np.cross(w, r)
    e = np.array([-math.sin(lo), math.cos(lo), 0]); n = np.array([-math.sin(la) * math.cos(lo), -math.sin(la) * math.sin(lo), math.cos(la)])
    return float(v @ e), float(v @ n)

# ---- tramos ----
st = shapefile.Reader(str(SRC / 'PB2002_steps'))
CL = ['OSR', 'OTF', 'OCB', 'SUB', 'CRB', 'CTF', 'CCB']
names = []; nmi = {}
cols = collections.defaultdict(list)
perim = collections.defaultdict(lambda: collections.Counter())
for rec in st.records():
    nm = rec['PLATEBOUND']
    if nm not in nmi:
        nmi[nm] = len(names); names.append(nm)
    cols['x1'].append(rec['STARTLONG']); cols['y1'].append(rec['STARTLAT']); cols['x2'].append(rec['FINALLONG']); cols['y2'].append(rec['FINALLAT'])
    cols['c'].append(CL.index(rec['STEPCLASS'])); cols['b'].append(nmi[nm])
    cols['v'].append(rec['VELOCITYLE']); cols['az'].append(rec['VELOCITYAZ']); cols['dv'].append(rec['VELOCITYDI']); cols['rl'].append(rec['VELOCITYRI'])
    a, b = (nm.replace('\\', '-').replace('/', '-')).split('-')
    L = rec['STEPLENGTH']
    for p in (a, b):
        perim[p]['tot'] += L; perim[p][rec['STEPCLASS']] += L
    if rec['STEPCLASS'] == 'SUB':
        down = a if '\\' in nm else b
        perim[down]['slab'] += L
        perim[a if down == b else b]['over'] += L
N = len(cols['c'])
steps = {
    'n': N,
    'xy': pack([np.array(cols[k]) for k in ('x1', 'y1', 'x2', 'y2')], 'i16', 0, 0.01),
    'c': cols['c'], 'b': cols['b'],
    'v': pack([np.array(cols['v']), np.array(cols['dv']), np.array(cols['rl'])], 'i16', 0, 0.1),
    'az': pack(np.array(cols['az']), 'i16', 0, 1),
}
# ---- estadísticas por placa ----
stats = {}
area_w = np.cos(np.radians(lats))[:, None] * np.ones((1, NX))
for c in CODES:
    m = grid == IDX[c]
    if not m.any():
        continue
    jj, ii = np.nonzero(m)
    sp = []; ww = []
    for j, i in zip(jj[::3], ii[::3]):
        e, n = vel(c, lats[j], lons[i]); sp.append(math.hypot(e, n)); ww.append(area_w[j, i])
    sp = np.array(sp); ww = np.array(ww)
    P = perim[c]
    stats[c] = {'v': round(float((sp * ww).sum() / ww.sum()) / 10, 2), 'per': round(P['tot']), 'slab': round(P['slab'] / P['tot'] * 100, 1),
                'ridge': round(P['OSR'] / P['tot'] * 100, 1), 'cont': None}
for c in ['PA', 'NZ', 'CO', 'AU', 'IN', 'PS', 'NA', 'SA', 'EU', 'AF', 'AN', 'AR', 'SO', 'CA', 'SU', 'JF']:
    s = stats[c]; print(f"{c:3} {ES[c]:24} v={s['v']:5.2f} cm/a  subducción {s['slab']:5.1f} %  dorsal {s['ridge']:5.1f} %  perímetro {s['per']} km")

out = {'codes': CODES, 'es': [ES[c] for c in CODES], 'poles': [PO[c][:3] for c in CODES], 'area': [PO[c][3] for c in CODES],
       'pa': PA_NNR, 'cls': CL, 'names': names,
       'grid': {'nx': NX, 'ny': NY, 'lon0': -180, 'lat0': 90, 'res': RES, 'id': pack(grid.astype(float), 'lin', 0, 254, step=1)},
       'steps': steps, 'stats': {c: stats[c] for c in stats}}
json.dump(out, open('placas.json', 'w'), separators=(',', ':'))
print('placas.json', round(pathlib.Path('placas.json').stat().st_size / 1024), 'KB; rejilla', round(size_kb(out['grid']['id']), 1), 'KB')
