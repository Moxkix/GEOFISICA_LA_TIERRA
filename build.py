#!/usr/bin/env python3
"""Ensambla los HTML autocontenidos: portada (index.html) y un hub por tema (tema1/ … tema6/)."""
import json, pathlib
R = pathlib.Path(__file__).parent
CSS = (R / 'src/common/style.css').read_text()
CORE = (R / 'src/common/core.js').read_text()
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='14' "
        "fill='%23cfe0ea' stroke='%231c2836' stroke-width='2'/%3E%3Cpath d='M2 16h28M16 2c-6 7-6 21 0 28M16 2c6 7 6 21 0 28' fill='none' "
        "stroke='%231c2836' stroke-width='1.5'/%3E%3C/svg%3E")
KICKER = 'Geografía General I · Geografía Física · UNED'
REPO = 'https://github.com/Moxkix/GEOFISICA_LA_TIERRA'
SITE = 'https://moxkix.github.io/GEOFISICA_LA_TIERRA/'
CC = 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es'
META = (f'<meta name="author" content="Iñaki Moro">\n<link rel="license" href="{CC}">\n'
        '<meta name="copyright" content="© 2026 Iñaki Moro · contenidos CC BY-NC-SA 4.0 · código MIT">')

def site_foot(copernicus, cls='site-foot', extra=''):
    """Pie común: autoría, carácter no oficial, licencias, aviso de Copernicus (si se usan datos de ERA5), uso de IA y cita."""
    cop = ('Contiene información modificada del Servicio de Cambio Climático de Copernicus (2026): reanálisis ERA5. '
           'Ni la Comisión Europea ni el ECMWF son responsables del uso que se haga de esa información. ') if copernicus else ''
    return f"""<footer class="{cls}">{extra}
<p><b>Autoría:</b> Iñaki Moro, profesor-tutor de la UNED, Centro Asociado de Vitoria-Gasteiz (2026). Material de apoyo a la tutoría, <b>no oficial</b>: no procede del equipo docente de la asignatura ni de la UNED.</p>
<p><b>Licencia:</b> los contenidos (textos, ilustraciones y diseño de los interactivos) se publican con licencia <a rel="license noopener" href="{CC}" target="_blank">CC BY-NC-SA 4.0</a>: se pueden compartir y adaptar citando la autoría, sin fines comerciales y con la misma licencia. El código, con <a href="{REPO}/blob/main/LICENSE" target="_blank" rel="noopener">licencia MIT</a>. Los datos de terceros conservan sus licencias (fuentes en la pestaña Inicio de cada tema y en el <a href="{REPO}#datos-y-licencias" target="_blank" rel="noopener">README</a>).</p>
<p>{cop}Elaborado con ayuda de herramientas de inteligencia artificial (Claude, de Anthropic), bajo la dirección y supervisión del autor.</p>
<p><b>Cómo citar:</b> Moro, I. (2026). <i>Interactivos de Geografía General I (Geografía Física)</i>. UNED, Centro Asociado de Vitoria-Gasteiz. <a href="{SITE}">{SITE}</a></p>
</footer>"""

def data_js(names):
    out = []
    for var, path in names:
        f = R / path
        if f.exists():
            out.append(f"const {var}={f.read_text().strip()};")
        else:
            out.append(f"const {var}=null;")
    return '\n'.join(out) + '\n'

def page(title, desc, header_title, body_js, home='../index.html', copernicus=False):
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="{ICON}">
{META}
<style>{CSS}</style>
</head>
<body>
<header class="top">
  <div class="top-row">
    <div class="brand"><span class="kicker"><a class="home-link" href="{home}" title="Todos los temas">← Temas</a> · {KICKER}</span><span class="title">{header_title}</span></div>
    <button class="place-pill" id="place-pill" type="button" title="Cambiar municipio"><span class="lbl">Municipio</span><b id="place-name">—</b><span class="chg">Cambiar</span></button>
  </div>
  <nav class="tabs" role="tablist" aria-label="Apartados del tema"></nav>
</header>
<main></main>
{site_foot(copernicus)}
<script>
{body_js}
</script>
</body>
</html>
"""

TEMAS = {
    'tema1': dict(
        title='Tema 1 · La Tierra planeta',
        desc='Interactivos del Tema 1 de Geografía General I (Geografía Física, UNED): forma y movimientos de la Tierra y su representación cartográfica.',
        header='Tema 1 · La Tierra planeta. Movimientos y representación',
        data=[('LAND', 'data/land2.json'), ('SHAPES', 'data/shapes.json'), ('MUN', 'data/mun.json'), ('GEOIDE', 'data/tema1/geoide.json')],
        files=['_config.js', 'geoide3d.js', 'tab_inicio.js', 'tab_forma.js', 'tab_insolacion.js', 'tab_coordenadas.js', 'tab_hora.js',
               'tab_coriolis.js', 'tab_estaciones.js', 'tab_proyecciones.js', 'tab_escala.js', 'tab_relieve.js', 'tab_cuestionario.js'],
    ),
    'tema2': dict(
        copernicus=True,
        title='Tema 2 · La temperatura',
        desc='Interactivos del Tema 2 de Geografía General I (Geografía Física, UNED): la atmósfera, la insolación terrestre y la temperatura.',
        header='Tema 2 · Elementos y factores climáticos I. La temperatura',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('ST', 'data/tema2/stations.json'), ('GRID', 'data/tema2/era5_grid.json')],
        files=['_config.js', 'common2.js', 'tab_inicio.js', 'tab_estructura.js', 'tab_aire.js', 'tab_balance.js', 'tab_tierramar.js',
               'tab_diario.js', 'tab_anual.js', 'tab_isotermas.js', 'tab_cuestionario.js'],
    ),
    'tema3': dict(
        copernicus=True,
        title='Tema 3 · La presión y la humedad',
        desc='Interactivos del Tema 3 de Geografía General I (Geografía Física, UNED): presión atmosférica, vientos y circulación general, humedad y precipitación.',
        header='Tema 3 · Elementos y factores climáticos II. La presión y la humedad atmosféricas',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('ST', 'data/tema2/stations.json'), ('COAST', 'data/tema3/coast_eu.json'),
              ('CLIMA', 'data/tema3/era5_clima.json'), ('DANA', 'data/tema3/dana.json'), ('VSUR', 'data/tema3/vsur.json')],
        files=['_config.js', '../tema2/common2.js', 'common3.js', 'casos.js', 'tab_inicio.js', 'tab_isobaras.js', 'tab_viento.js', 'tab_circulacion.js',
               'tab_adiabatico.js', 'tab_frentes.js', 'tab_precipitacion.js', 'tab_regimenes.js', 'tab_cuestionario.js'],
    ),
    'tema4': dict(
        copernicus=True,
        title='Tema 4 · Los océanos',
        desc='Interactivos del Tema 4 de Geografía General I (Geografía Física, UNED): las aguas marinas, sus movimientos (mareas, olas, corrientes, circulación abisal, nivel del mar) y la relación entre océano y atmósfera.',
        header='Tema 4 · Los océanos',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('ST', 'data/tema2/stations.json'), ('COAST', 'data/tema3/coast_eu.json'),
              ('VIENTOS', 'data/tema4/vientos.json'), ('MAREAS', 'data/tema4/mareas.json'), ('OCEANO', 'data/tema4/oceano.json'), ('PERFILES', 'data/tema4/perfiles.json'),
              ('RELIEVE', 'data/tema4/relieve.json'), ('CICLONES', 'data/tema4/ciclones.json'), ('CIARAN', 'data/tema4/ciaran.json'),
              ('NIVEL', 'data/tema4/nivel.json'), ('ENSO', 'data/tema4/enso.json')],
        files=['_config.js', '../tema2/common2.js', '../tema3/common3.js', 'common4.js', 'tab_inicio.js', 'tab_salinidad.js', 'tab_densidad.js',
               'tab_vertical.js', 'tab_mareas.js', 'tab_olas.js', 'tab_corrientes.js', 'tab_ekman.js', 'tab_botella.js', 'tab_abisal.js',
               'tab_nivel.js', 'tab_clima.js', 'tab_cuestionario.js'],
    ),
    'tema5': dict(
        copernicus=True,
        title='Tema 5 · Clasificación de los climas. Climas azonales',
        desc='Interactivos del Tema 5 de Geografía General I (Geografía Física, UNED): clasificación de los climas (Köppen), los climas del mundo y de los municipios españoles, climas secos y de montaña, y el clima en el tiempo.',
        header='Tema 5 · La diversidad climática I. Clasificación de los climas. Los climas azonales',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('ST', 'data/tema2/stations.json'), ('COAST', 'data/tema3/coast_eu.json'),
              ('KMUNDO', 'data/tema5/koppen_mundo.json'), ('KES', 'data/tema5/koppen_espana.json'), ('DESIERTOS', 'data/tema5/desiertos.json'),
              ('HADCRUT', 'data/tema5/hadcrut.json'), ('LGMR', 'data/tema5/lgmr.json')],
        files=['_config.js', '../tema2/common2.js', '../tema3/common3.js', '../tema4/common4.js', 'koppen.js', 'common5.js', 'tab_inicio.js', 'tab_clasificar.js',
               'tab_koppen.js', 'tab_mapa.js', 'tab_espana.js', 'tab_secos.js', 'tab_montana.js', 'tab_tiempo.js', 'tab_cuestionario.js'],
    ),
    'tema6': dict(
        copernicus=True,
        title='Tema 6 · Los climas zonales',
        desc='Interactivos del Tema 6 de Geografía General I (Geografía Física, UNED): los climas intertropicales, templados y polares, sus causas y sus paisajes, con datos de 1991-2020.',
        header='Tema 6 · La diversidad climática II. Los climas zonales: intertropicales, templados y polares',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('ST', 'data/tema2/stations.json'), ('COAST', 'data/tema3/coast_eu.json'),
              ('KMUNDO', 'data/tema5/koppen_mundo.json'), ('KES', 'data/tema5/koppen_espana.json'), ('VIENTOS', 'data/tema4/vientos.json'),
              ('POLAR', 'data/tema6/polar.json'), ('BIOMAS', 'data/tema6/biomas.json')],
        files=['_config.js', '../tema2/common2.js', '../tema3/common3.js', '../tema4/common4.js', '../tema5/koppen.js', '../tema5/common5.js', 'common6.js',
               'tab_inicio.js', 'tab_mosaico.js', 'tab_intertropicales.js', 'tab_subtropicales.js', 'tab_oceanico.js', 'tab_polares.js',
               'tab_vegetacion.js', 'tab_identifica.js', 'tab_cuestionario.js'],
    ),
    'tema7a': dict(
        title='Tema 7a · Estructura y dinámica terrestres',
        desc='Interactivos del Tema 7 de Geografía General I (Geografía Física, UNED), primera parte: el interior de la Tierra, la litosfera y la isostasia, la deriva continental, la expansión del fondo oceánico y la tectónica de placas.',
        header='Tema 7a · La estructura y dinámica terrestres',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('INTERIOR', 'data/tema7a/interior.json'), ('CORTEZA', 'data/tema7a/corteza.json'),
              ('PLACAS', 'data/tema7a/placas.json'), ('PALEO', 'data/tema7a/paleo.json'), ('SISMOS', 'data/tema7a/sismos.json'), ('VOLCANES', 'data/tema7a/volcanes.json'),
              ('EDAD', 'data/tema7a/edad.json'), ('RELIEVE7', 'data/tema7a/relieve.json'), ('IGN7', 'data/tema7a/ign.json')],
        files=['_config.js', 'common7.js', 'tab_inicio.js', 'tab_interior.js', 'tab_litosfera.js', 'tab_deriva.js', 'tab_fondo.js', 'tab_placas.js',
               'tab_bordes.js', 'tab_cuestionario.js'],
    ),
    'tema7b': dict(
        title='Tema 7b · Rocas, tiempo geológico y deformaciones',
        desc='Interactivos del Tema 7 de Geografía General I (Geografía Física, UNED), segunda parte: las rocas eruptivas, sedimentarias y metamórficas y su ciclo, el tiempo geológico, los pliegues y las fallas.',
        header='Tema 7b · Los componentes litológicos y tectónicos del relieve',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('ROCAS', 'data/tema7b/rocas.json'), ('ESTRUCT', 'data/tema7b/estructuras.json')],
        files=['_config.js', '../tema7a/common7.js', 'common7b.js', 'tab_inicio.js', 'tab_igneas.js', 'tab_sedimentarias.js', 'tab_metamorficas.js', 'tab_tiempo.js',
               'tab_pliegues.js', 'tab_fallas.js', 'tab_identifica.js', 'tab_cuestionario.js'],
    ),
    'tema8': dict(
        title='Tema 8 · Los relieves estructurales',
        desc='Interactivos del Tema 8 de Geografía General I (Geografía Física, UNED): las grandes unidades de la corteza y los relieves estructurales horizontales, en cuestas, plegados, apalachenses, fallados y volcánicos.',
        header='Tema 8 · Los relieves estructurales',
        data=[('LAND', 'data/land2.json'), ('MUN', 'data/mun.json'), ('PROV8', 'data/tema8/provincias.json'), ('VOLC8', 'data/tema8/volcanes8.json'),
              ('PERF8', 'data/tema8/perfiles.json'), ('DEM8', 'data/tema8/dem.json')],
        files=['_config.js', '../tema7a/common7.js', '../tema7b/common7b.js', 'common8.js', 'tab_inicio.js', 'tab_unidades.js', 'tab_horizontal.js', 'tab_cuestas.js',
               'tab_plegado.js', 'tab_apalachense.js', 'tab_fallado.js', 'tab_volcanico.js', 'tab_identifica.js', 'tab_cuestionario.js'],
    ),
}

for key, t in TEMAS.items():
    for var, path in t['data']:
        f = R / path
        if f.exists() and f.stat().st_size < 50_000_000 and '"prueba":true' in f.read_text()[:400000]:
            print(f'¡AVISO! {path} es un archivo de PRUEBA: no publicar')
    src = R / 'src' / key
    js = data_js(t['data']) + CORE + '\n' + '\n'.join((src / f).read_text() for f in t['files'] if (src / f).exists()) + '\nH.start();\n'
    html = page(t['title'], t['desc'], t['header'], js, copernicus=t.get('copernicus', False))
    out = R / key / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(html)
    print(f'{key}/index.html', round(len(html.encode()) / 1024), 'KB')

# ---------- portada común ----------
portada = (R / 'src/portada.html').read_text().replace('/*CSS*/', CSS).replace('ICON_HREF', ICON).replace('<!--META-->', META)
portada = portada.replace('<!--PIE-->', site_foot(True, 'portada-foot', '\n<p>Cada tema es un único archivo HTML autocontenido que funciona sin conexión (salvo la geolocalización) y se puede guardar en el propio dispositivo.</p>'))
(R / 'index.html').write_text(portada)
print('index.html (portada)', round(len(portada.encode()) / 1024), 'KB')
