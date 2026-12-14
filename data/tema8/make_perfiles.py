"""Convierte t8_perfiles_etopo.csv (gee/tema8_relieves.js) en perfiles.json para la pestaña Grandes unidades."""
import csv, json, os, collections
H = os.path.dirname(os.path.abspath(__file__))
INFO = {
  'galicia': ('Galicia (margen atlántico)', 'De Galicia hacia el oeste: plataforma, talud y llanura abisal de un margen pasivo; la elevación intermedia es el banco de Galicia, un bloque continental adelgazado.'),
  'cantabrico': ('Cantábrico', 'Desde unos 15 km de la costa de Cantabria hacia el norte: la plataforma es tan estrecha que el perfil empieza ya en su borde, y el talud baja en pocos kilómetros a la llanura abisal del golfo de Vizcaya.'),
  'japon': ('Japón (margen pacífico)', 'Del continente asiático al Pacífico: cuenca marginal (mar del Japón), arco insular de Honshu y fosa del Japón.'),
  'marianas': ('Marianas', 'Arco insular de las Marianas, con la fosa al este; a esta latitud la fosa es menos profunda que en el abismo Challenger, más al sur.'),
  'chile': ('Chile (borde andino)', 'Fosa de Atacama y cordillera de los Andes: subducción bajo un continente, sin arco insular ni cuenca marginal.'),
  'dorsal': ('Dorsal atlántica', 'Llanura abisal, flanco y eje de la dorsal centroatlántica: el fondo es más somero cuanto más joven es la corteza.'),
  'hawai': ('Hawái', 'Volcanes escudo de Hawái levantados desde la llanura abisal: más de 9 km desde su base.'),
}
d = collections.defaultdict(list)
for r in csv.DictReader(open(os.path.join(H, 'raw', 't8_perfiles_etopo.csv'))):
    if r['z'] in ('', None): continue
    d[r['perfil']].append([round(float(r['km']), 1), int(round(float(r['z'])))])
out = {}
for k, (n, t) in INFO.items():
    v = sorted(d[k]); out[k] = {'n': n, 't': t, 'd': v}
json.dump(out, open(os.path.join(H, 'perfiles.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v['d']) for k, v in out.items()})
