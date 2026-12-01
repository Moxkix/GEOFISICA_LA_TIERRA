"""Tema 7a · Volcanes activos en el Holoceno (Global Volcanism Program, Smithsonian Institution, Volcanoes of the
World). Entrada: el CSV del servicio WFS del GVP (capa Smithsonian_VOTW_Holocene_Volcanoes).
Salida: volcanes.json (latitud, longitud, contexto tectónico, nombre, país y última erupción)."""
import csv, json, sys, pathlib, collections
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tema4'))
import numpy as np
from gt4 import pack, size_kb

rows = list(csv.DictReader(open(sys.argv[1], newline='', encoding='utf-8')))
print(len(rows), 'volcanes'); print(collections.Counter(r['Tectonic_Setting'] for r in rows).most_common())
TS = {'Subduction zone': 's', 'Rift zone': 'r', 'Intraplate': 'i'}
lat = np.array([float(r['Latitude']) for r in rows]); lon = np.array([float(r['Longitude']) for r in rows])
ts = ''.join(TS.get(r['Tectonic_Setting'].split(' / ')[0].strip(), '?') for r in rows)
def ly(r):
    v = (r.get('Last_Eruption_Year') or '').strip()
    try:
        return int(float(v))
    except ValueError:
        return None
out = {'lat': pack(lat, 'i16', 0, 0.01), 'lon': pack(lon, 'i16', 0, 0.01), 'ts': ts,
       'nm': [r['Volcano_Name'] for r in rows], 'co': [r['Country'] for r in rows], 'ly': [ly(r) for r in rows]}
json.dump(out, open(pathlib.Path(__file__).parent / 'volcanes.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('volcanes.json', round(pathlib.Path(pathlib.Path(__file__).parent / 'volcanes.json').stat().st_size / 1024), 'KB')
