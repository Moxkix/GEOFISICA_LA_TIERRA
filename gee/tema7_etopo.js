// =====================================================================
// Geografía General I (UNED) · Tema 7a · Estructura y dinámica terrestres
// Relieve mundial para la curva hipsométrica, la profundidad del fondo oceánico frente a su edad
// y los perfiles topográficos de los bordes de placa.
//
// Lanza UNA exportación a Google Drive (carpeta GEE_tema7), en enteros de 16 bits:
//   etopo_mundo_5min.tif  altitud y profundidad (m) en una rejilla de 5' (1/12°), 4320 × 2160 celdas,
//                         dos bandas:
//     SUP  superficie (ETOPO1, «ice_surface»: la superficie de los casquetes de hielo)
//     ROC  roca (ETOPO1, «bedrock»: el lecho rocoso bajo el hielo de la Antártida y Groenlandia)
// Cada celda es la media de los 25 píxeles de 1' de ETOPO1 (Amante y Eakins, 2009) que contiene.
// Tarda unos minutos y consume muy pocas EECU.
// =====================================================================

var etopo = ee.Image('NOAA/NGDC/ETOPO1');
var RES = 1 / 12;
var T = [RES, 0, -180, 0, -RES, 90];
var img = etopo.select(['ice_surface', 'bedrock'], ['SUP', 'ROC'])
  .reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 64})
  .reproject({crs: 'EPSG:4326', crsTransform: T});

Export.image.toDrive({
  image: img.round().toInt16(),
  description: 'etopo_mundo_5min',
  folder: 'GEE_tema7',
  fileNamePrefix: 'etopo_mundo_5min',
  region: ee.Geometry.Rectangle([-180, -90, 180, 90], null, false),
  crs: 'EPSG:4326',
  crsTransform: T,
  fileFormat: 'GeoTIFF',
  maxPixels: 1e10
});
