// =====================================================================
// Geografía General I (UNED) · Tema 8 · Los relieves estructurales
// Relieve real de los ejemplos del tema (Copernicus DEM GLO-30) y perfiles
// de los bordes continentales (ETOPO1).
//
// Lanza 2 exportaciones a Google Drive, carpeta GEE_tema8:
//
//   1. t8_dem_sitios.csv  una fila por lugar: sitio, lat, lon, km y la matriz de cotas
//      (200 × 200 celdas, metros, filas de norte a sur) en JSON.
//   2. t8_perfiles_etopo.csv  perfiles del fondo oceánico (un punto cada 2 km):
//      perfil, km, lat, lon, z (m).
//
// Tarda unos minutos y consume pocas EECU (recuadros pequeños).
// Copernicus DEM GLO-30 © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018,
// facilitado por el programa Copernicus de la Comisión Europea.
// =====================================================================

// [nombre, lat, lon, lado del recuadro en km]
var SITIOS = [
  ['hita', 40.822, -3.050, 12],            // cerro testigo de Hita
  ['alcarria', 40.73, -2.87, 24],          // páramo y valles en cornisa (Brihuega-Trillo)
  ['bardenas', 42.20, -1.50, 14],          // Castildetierra, Bardenas Reales
  ['loras', 42.78, -4.17, 24],             // las Loras (Peña Amaya, Valdivia)
  ['sepulveda', 41.30, -3.75, 16],         // cuestas del borde del Sistema Central (Sepúlveda)
  ['pancorbo', 42.63, -3.11, 12],          // desfiladero de Pancorbo (cluse)
  ['lumbier', 42.64, -1.28, 16],           // hoces de Lumbier y Arbayún
  ['sandonato', 42.88, -1.97, 16],         // sinclinal colgado de San Donato (Beriain)
  ['oroel', 42.52, -0.52, 14],             // Peña Oroel
  ['alhama', 41.29, -1.89, 14],            // sinclinal colgado de Alhama de Aragón
  ['urbasa', 42.83, -2.10, 30],            // Urbasa y Andía
  ['cantabria', 42.60, -2.62, 20],         // sierra de Cantabria (frente de cabalgamiento)
  ['esla', 42.80, -5.03, 14],              // manto del Esla (Valdoré)
  ['villuercas', 39.47, -5.38, 30],        // relieve apalachense de las Villuercas
  ['apalaches', 40.55, -77.55, 40],        // Valley and Ridge (Pensilvania)
  ['gredos', 40.25, -5.15, 30],            // escarpe de falla de Gredos y valle del Tiétar
  ['alhamamurcia', 37.73, -1.55, 16],      // falla de Alhama de Murcia, facetas de la sierra de la Tercia
  ['teton', 43.75, -110.80, 30],           // falla de Teton (fig. 8.20a)
  ['cotedor', 47.10, 4.85, 30],            // Côte d'Or, montaña borgoñona (fig. 8.24)
  ['anana', 42.80, -2.98, 10],             // diapiro de Añana
  ['teide', 28.27, -16.64, 24],            // caldera de Las Cañadas y Teide
  ['tajogaite', 28.61, -17.87, 12],        // Tajogaite (La Palma, 2021)
  ['taburiente', 28.72, -17.88, 16],       // caldera de Taburiente
  ['garrotxa', 42.16, 2.52, 12],           // volcanes de la Garrotxa (Croscat, Santa Margarida)
  ['calatrava', 38.86, -3.87, 20],         // Campo de Calatrava
  ['gata', 36.80, -2.10, 20],              // Cabo de Gata
  ['rocacano', 28.20, -17.24, 10],         // Roque Cano y Roque de Agando (La Gomera, necks)
  ['shiprock', 36.69, -108.84, 14],        // Ship Rock (neck y diques)
  ['maunaloa', 19.47, -155.60, 60],        // Mauna Loa (volcán en escudo)
  ['etna', 37.75, 15.00, 30]               // Etna (estratovolcán)
];

var N = 200;           // celdas por lado
var col = ee.ImageCollection('COPERNICUS/DEM/GLO30').select('DEM');
// El mosaico pierde la proyección nativa (queda a 1°, y el remuestreo salía casi plano):
// en cada lugar se le devuelve la de la tesela que lo contiene.

// Cada lugar se promedia a una rejilla de N × N en grados y se lee entero con
// sampleRectangle; la tabla lleva una fila por lugar con la matriz de cotas en JSON.
var filas = ee.FeatureCollection(SITIOS.map(function (s) {
  var lat = s[1], lon = s[2], km = s[3];
  var dLat = km / 111.32, dLon = km / (111.32 * Math.cos(lat * Math.PI / 180));
  var res = [dLon / N, 0, lon - dLon / 2, 0, -dLat / N, lat + dLat / 2];
  var pt = ee.Geometry.Point([lon, lat]);
  var dem = col.filterBounds(pt.buffer(km * 1000)).mosaic()
    .setDefaultProjection(ee.Image(col.filterBounds(pt).first()).projection());
  var img = dem.reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 1024})
    .reproject({crs: 'EPSG:4326', crsTransform: res}).round().toInt16().rename('z');
  // recuadro un poco hacia dentro, para no coger una fila de más por los bordes
  var e = 0.25;
  var rect = ee.Geometry.Rectangle([lon - dLon / 2 + e * dLon / N, lat - dLat / 2 + e * dLat / N,
                                    lon + dLon / 2 - e * dLon / N, lat + dLat / 2 - e * dLat / N], null, false);
  var z = ee.Array(img.sampleRectangle({region: rect, defaultValue: -32768}).get('z'));
  return ee.Feature(null, {sitio: s[0], lat: lat, lon: lon, km: km, z: ee.String.encodeJSON(z.toList())});
}));

Export.table.toDrive({
  collection: filas,
  description: 't8_dem_sitios',
  folder: 'GEE_tema8',
  fileNamePrefix: 't8_dem_sitios',
  fileFormat: 'CSV',
  selectors: ['sitio', 'lat', 'lon', 'km', 'z']
});

// ---------- perfiles de ETOPO1 ----------
// [nombre, lat0, lon0, lat1, lon1]
var PERFILES = [
  ['galicia', 42.9, -7.5, 42.9, -16.0],     // borde atlántico: plataforma, talud, llanura abisal
  ['cantabrico', 43.6, -4.0, 45.5, -4.0],   // plataforma estrecha del Cantábrico
  ['japon', 41.0, 128.5, 37.5, 146.5],      // borde pacífico: cuenca marginal (mar del Japón), arco, fosa
  ['marianas', 16.0, 134.0, 16.0, 150.0],   // arco insular y fosa de las Marianas
  ['chile', -23.5, -77.0, -23.5, -65.0],    // fosa de Atacama y Andes (borde sin arco insular)
  ['dorsal', 30.0, -60.0, 30.0, -30.0],     // llanura abisal y dorsal atlántica
  ['hawai', 19.5, -162.0, 19.5, -150.0]     // volcán escudo sobre la llanura abisal
];
var etopo = ee.Image('NOAA/NGDC/ETOPO1').select('bedrock');
var R = 6371.0;
function dist(a, b, c, d) {
  var p1 = a * Math.PI / 180, p2 = c * Math.PI / 180, dp = p2 - p1, dl = (d - b) * Math.PI / 180;
  var h = Math.pow(Math.sin(dp / 2), 2) + Math.cos(p1) * Math.cos(p2) * Math.pow(Math.sin(dl / 2), 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}
var puntos = [];
PERFILES.forEach(function (p) {
  var L = dist(p[1], p[2], p[3], p[4]);
  var n = Math.round(L / 2);
  for (var k = 0; k <= n; k++) {
    var t = k / n, la = p[1] + (p[3] - p[1]) * t, lo = p[2] + (p[4] - p[2]) * t;
    puntos.push(ee.Feature(ee.Geometry.Point([lo, la]), {perfil: p[0], km: Math.round(L * t * 10) / 10, lat: la, lon: lo}));
  }
});
var muestras = etopo.sampleRegions({collection: ee.FeatureCollection(puntos), scale: 1852, geometries: false})
  .map(function (f) { return f.set('z', f.get('bedrock')); });
Export.table.toDrive({
  collection: muestras,
  description: 't8_perfiles_etopo',
  folder: 'GEE_tema8',
  fileNamePrefix: 't8_perfiles_etopo',
  fileFormat: 'CSV',
  selectors: ['perfil', 'km', 'lat', 'lon', 'z']
});
