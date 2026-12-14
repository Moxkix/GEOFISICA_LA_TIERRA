"""Tema 8 · Tipos de edificio volcánico de los volcanes del Holoceno (Global Volcanism Program, Smithsonian Institution,
Volcanoes of the World, v. 5). Entrada: Smithsonian_VOTW_Holocene_Volcanoes.csv (el mismo del Tema 7a).
Salida: volcanes8.json: [lat, lon, clase de edificio, nombre, país, última erupción, roca principal]."""
import csv, json, sys, pathlib, collections
rows = list(csv.DictReader(open(sys.argv[1], newline='', encoding='utf-8')))
def clase(t):
    t = t.lower()
    if t.startswith('strato') or t.startswith('compound') or t.startswith('complex'): return 'E'   # estratovolcán o compuesto
    if t.startswith('shield'): return 'S'                                                          # escudo
    if t.startswith('caldera'): return 'C'
    if t.startswith('lava dome'): return 'D'                                                       # domo
    if 'cone' in t or t.startswith('maar') or t.startswith('tuff') or t.startswith('explosion'): return 'P'  # conos piroclásticos, maares
    if t.startswith('fissure') or t.startswith('crater row'): return 'F'                          # fisuras
    if t.startswith('volcanic field'): return 'K'                                                  # campos volcánicos
    return None
ROCA = {'Andesite / Basaltic Andesite': 'a', 'Basalt / Picro-Basalt': 'b', 'Dacite': 'd', 'Rhyolite': 'r', 'Trachybasalt / Tephrite Basanite': 'b',
        'Trachyandesite / Basaltic Trachyandesite': 'a', 'Trachyte / Trachydacite': 't', 'Foidite': 'b', 'Phono-tephrite /  Tephri-phonolite': 't', 'Phonolite': 't'}
out = []
for r in rows:
    k = clase(r['Primary_Volcano_Type'])
    if not k: continue
    try: ly = int(float(r['Last_Eruption_Year']))
    except ValueError: ly = None
    out.append([round(float(r['Latitude']), 2), round(float(r['Longitude']), 2), k, r['Volcano_Name'], r['Country'], ly, ROCA.get(r['Major_Rock_Type'].strip(), '')])
print(collections.Counter(o[2] for o in out), collections.Counter(o[6] for o in out))
dst = pathlib.Path(__file__).parent / 'volcanes8.json'
json.dump(out, open(dst, 'w'), separators=(',', ':'), ensure_ascii=False)
print(dst.name, round(dst.stat().st_size / 1024), 'KB')
