/* ============================================================
   Tema 7b · utilidades: azar con semilla, texturas de rocas
   dibujadas por el propio programa (ígneas, metamórficas y
   detríticas) y tramas de estratos para los cortes geológicos.
   ============================================================ */
const T7R = (() => {
  const T = {};
  T.rng = (seed = 1) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  /* minerales: nombre y color */
  T.MIN = { qz: ['Cuarzo', '#e6e3dc'], kfs: ['Feldespato potásico', '#e3ab93'], pl: ['Plagioclasa', '#f5f2ea'], bi: ['Biotita (mica negra)', '#2b2522'],
    amp: ['Anfíbol', '#34402f'], px: ['Piroxeno', '#46512f'], ol: ['Olivino', '#8a9a3c'] };
  /* composición mineral aproximada (% en volumen) según la sílice (esquema clásico de las rocas ígneas) */
  const KEY = [[44, { ol: 62, px: 30, pl: 5, amp: 3 }], [50, { ol: 10, px: 37, pl: 48, amp: 5 }], [57, { px: 8, amp: 27, pl: 55, bi: 5, qz: 3, kfs: 2 }],
    [64, { amp: 13, bi: 12, pl: 42, qz: 20, kfs: 13 }], [70, { amp: 5, bi: 9, pl: 25, qz: 28, kfs: 33 }], [76, { bi: 5, pl: 17, qz: 33, kfs: 45 }]];
  T.mode = (si) => {
    si = H.clamp(si, 44, 76); let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= si) i++;
    const [a, A] = KEY[i], [b, B] = KEY[i + 1], t = (si - a) / (b - a), out = {};
    for (const k of Object.keys(T.MIN)) out[k] = (A[k] || 0) * (1 - t) + (B[k] || 0) * t;
    return out;
  };
  T.mafic = (m) => m.bi + m.amp + m.px + m.ol;
  const pick = (m, r) => { let x = r() * 100, acc = 0; for (const k of Object.keys(T.MIN)) { acc += m[k]; if (x <= acc) return k; } return 'pl'; };
  const crystal = (ctx, x, y, s, k, r, eu = false) => {
    const n = eu ? 6 : 5 + Math.floor(r() * 3), a0 = r() * Math.PI, el = k === 'bi' || k === 'amp' ? 0.45 : k === 'pl' || k === 'kfs' ? 0.6 : 0.85;
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = a0 + i * 2 * Math.PI / n + (eu ? 0 : (r() - 0.5) * 0.6), rr = s * (eu ? 1 : 0.75 + r() * 0.45); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * el; const ca = Math.cos(a0), sa = Math.sin(a0); ctx.lineTo(x + px * ca - py * sa, y + px * sa + py * ca); }
    ctx.closePath(); ctx.fillStyle = T.MIN[k][1]; ctx.fill(); ctx.strokeStyle = 'rgba(40,30,20,.35)'; ctx.lineWidth = 0.6; ctx.stroke();
  };
  /* textura ígnea: grain = 'grueso' | 'porfidico' | 'fino' | 'vitreo' */
  T.igneous = (ctx, w, h, si, grain, seed = 7) => {
    const m = T.mode(si), r = T.rng(seed);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    if (grain === 'vitreo') {
      const g = ctx.createLinearGradient(0, 0, w, h); const dark = si < 60 ? '#1f1f22' : '#2c2a30'; g.addColorStop(0, dark); g.addColorStop(0.5, '#4a4850'); g.addColorStop(1, dark);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(w * r(), h * r(), 20 + r() * 60, r() * 3, r() * 3 + 1.2); ctx.stroke(); }
      ctx.restore(); return m;
    }
    const mat = (() => { const mf = T.mafic(m) / 100; const c = H.mix([226, 222, 214], [52, 56, 50], Math.min(1, mf * 1.25)); return `rgb(${c.map(Math.round)})`; })();
    ctx.fillStyle = mat; ctx.fillRect(0, 0, w, h);
    if (grain === 'grueso') { const S = Math.max(7, w / 22); for (let i = 0; i < (w * h) / (S * S) * 2.2; i++) crystal(ctx, r() * w, r() * h, S * (0.6 + r() * 0.6), pick(m, r), r); }
    else {
      const S = 1.6; ctx.globalAlpha = 0.9; for (let i = 0; i < (w * h) / 5; i++) { ctx.fillStyle = T.MIN[pick(m, r)][1]; ctx.fillRect(r() * w, r() * h, S, S); } ctx.globalAlpha = 1;
      if (grain === 'porfidico' || grain === 'fino') { const n = grain === 'porfidico' ? 16 : 5, S2 = grain === 'porfidico' ? Math.max(6, w / 26) : Math.max(3, w / 60); const ph = si > 63 ? ['kfs', 'qz', 'pl'] : si > 52 ? ['pl', 'amp'] : ['pl', 'px', 'ol']; for (let i = 0; i < n; i++) crystal(ctx, r() * w, r() * h, S2 * (0.7 + r() * 0.5), ph[Math.floor(r() * ph.length)], r, true); }
    }
    ctx.restore(); return m;
  };
  /* tramas de los estratos (patrones repetidos) */
  const PAT = {};
  T.pattern = (ctx, kind) => {
    if (PAT[kind]) return ctx.createPattern(PAT[kind], 'repeat');
    const c = document.createElement('canvas'); const s = 24; c.width = s; c.height = s; const x = c.getContext('2d');
    const bg = { caliza: '#dfe3ea', arenisca: '#ecd9a6', lutita: '#b9b7a8', conglomerado: '#e2cf9e', marga: '#cfd3c2', yeso: '#f1eee6', granito: '#e8c7c2', basalto: '#6e6a6a', sal: '#f4f4f0', esquisto: '#b8b2a2', caliza2: '#cbd5e0' }[kind] || '#ddd';
    x.fillStyle = bg; x.fillRect(0, 0, s, s); x.strokeStyle = 'rgba(40,40,40,.55)'; x.fillStyle = 'rgba(40,40,40,.55)'; x.lineWidth = 1;
    if (kind === 'caliza' || kind === 'caliza2') { x.beginPath(); x.moveTo(0, 0.5); x.lineTo(s, 0.5); x.moveTo(0, 12.5); x.lineTo(s, 12.5); x.moveTo(6.5, 0); x.lineTo(6.5, 12); x.moveTo(18.5, 12); x.lineTo(18.5, 24); x.stroke(); }
    else if (kind === 'arenisca') { const r = T.rng(3); for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(r() * s, r() * s, 0.9, 0, 7); x.fill(); } }
    else if (kind === 'lutita') { x.beginPath(); for (const [a, y] of [[2, 4], [13, 10], [5, 16], [15, 22]]) { x.moveTo(a, y + 0.5); x.lineTo(a + 7, y + 0.5); } x.stroke(); }
    else if (kind === 'conglomerado') { x.beginPath(); x.ellipse(7, 7, 4, 3, 0.3, 0, 7); x.moveTo(21, 17); x.ellipse(17, 17, 4, 3, -0.4, 0, 7); x.stroke(); }
    else if (kind === 'marga') { x.beginPath(); x.moveTo(0, 6.5); x.lineTo(s, 6.5); x.moveTo(0, 18.5); x.lineTo(s, 18.5); x.stroke(); x.beginPath(); x.moveTo(4, 12.5); x.lineTo(10, 12.5); x.moveTo(16, 0.5); x.lineTo(22, 0.5); x.stroke(); }
    else if (kind === 'yeso' || kind === 'sal') { x.beginPath(); x.moveTo(6, 4); x.lineTo(9, 8); x.lineTo(12, 4); x.moveTo(16, 15); x.lineTo(19, 19); x.lineTo(22, 15); x.stroke(); }
    else if (kind === 'granito') { x.beginPath(); for (const [a, b] of [[6, 6], [18, 18]]) { x.moveTo(a - 3, b); x.lineTo(a + 3, b); x.moveTo(a, b - 3); x.lineTo(a, b + 3); } x.stroke(); }
    else if (kind === 'basalto') { x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(4, 4); x.lineTo(8, 8); x.moveTo(16, 16); x.lineTo(20, 20); x.stroke(); }
    else if (kind === 'esquisto') { x.beginPath(); x.moveTo(0, 6); x.quadraticCurveTo(6, 3, 12, 6); x.quadraticCurveTo(18, 9, 24, 6); x.moveTo(0, 18); x.quadraticCurveTo(6, 15, 12, 18); x.quadraticCurveTo(18, 21, 24, 18); x.stroke(); }
    PAT[kind] = c; return ctx.createPattern(c, 'repeat');
  };
  T.KIND_NAME = { caliza: 'Caliza', caliza2: 'Caliza', arenisca: 'Arenisca', lutita: 'Lutita (arcilla)', conglomerado: 'Conglomerado', marga: 'Marga', yeso: 'Yeso', granito: 'Granito', basalto: 'Basalto', sal: 'Sal (halita)', esquisto: 'Esquisto' };
  /* lugares de España donde ver rocas y estructuras: [nombre, lat, lon, categoría, texto, pestaña] */
  T.CAT = { ign: ['Rocas ígneas', '#c2402e', 'igneas'], sed: ['Rocas sedimentarias', '#d4a017', 'sedimentarias'], met: ['Rocas metamórficas', '#7a4a86', 'metamorficas'],
    ple: ['Pliegues', '#2d7a4c', 'pliegues'], fal: ['Fallas', '#1f6f8b', 'fallas'], dia: ['Diapiros', '#b4531d', 'pliegues'], gss: ['«Clavos de oro»', '#8a6d1f', 'tiempo'] };
  T.SITES = [
    ['Peridotitas de Ronda (Málaga)', 36.53, -5.12, 'ign', 'Peridotitas del manto que afloran en superficie, en uno de los mayores macizos de este tipo del mundo.'],
    ['Cabo de Gata (Almería)', 36.77, -2.11, 'ign', 'Andesitas, dacitas y riolitas de un volcanismo del Mioceno, de hace unos 15 a 7 Ma.'],
    ['Sierra de Gredos (Ávila)', 40.25, -5.28, 'ign', 'Granitos del batolito varisco del Sistema Central, de hace unos 300 Ma.'],
    ['Zona volcánica de la Garrotxa (Girona)', 42.14, 2.53, 'ign', 'Más de 40 conos volcánicos de basalto; las erupciones más recientes tienen entre unos 15 000 y 8000 años.'],
    ['Campo de Calatrava (Ciudad Real)', 38.87, -3.83, 'ign', 'Cientos de pequeños volcanes y maares, del Mioceno al Cuaternario.'],
    ['Teide (Tenerife)', 28.27, -16.64, 'ign', 'Estratovolcán de 3715 m, el pico más alto de España, con coladas de basaltos y fonolitas.'],
    ['Timanfaya (Lanzarote)', 29.01, -13.75, 'ign', 'Campo de lavas de la erupción de 1730-1736, una de las mayores erupciones fisurales de la historia.'],
    ['Tajogaite (La Palma)', 28.61, -17.87, 'ign', 'Volcán de la erupción de 2021, que duró 85 días.'],
    ['Montserrat (Barcelona)', 41.59, 1.84, 'sed', 'Conglomerados de antiguos abanicos aluviales del Eoceno.'],
    ['Flysch de Zumaia (Gipuzkoa)', 43.30, -2.26, 'gss', 'Estratos alternos de calizas, margas y areniscas, del Cretácico al Eoceno, con el límite de la extinción de los dinosaurios y dos «clavos de oro» del Paleoceno.'],
    ['Gorrondatxe, Getxo (Bizkaia)', 43.38, -3.01, 'gss', 'Flysch del Eoceno con el «clavo de oro» de la base del Luteciense.'],
    ['Olazagutía (Navarra)', 42.87, -2.19, 'gss', '«Clavo de oro» de la base del Santoniense (Cretácico superior), en una cantera.'],
    ['Fuentelsaz (Guadalajara)', 41.08, -1.83, 'gss', '«Clavo de oro» de la base del Aaleniense (Jurásico medio).'],
    ['Río Argos, cerca de Caravaca de la Cruz (Murcia)', 38.10, -1.89, 'gss', '«Clavo de oro» de la base del Barremiense (Cretácico inferior), ratificado en 2023.'],
    ['El Pintado, sierra Norte de Sevilla', 37.985, -5.929, 'gss', '«Clavo de oro» de la base del Telychiense (Silúrico inferior), ratificado en 2024.'],
    ['Salinas de Añana (Álava)', 42.80, -2.98, 'dia', 'Diapiro de sal del Triásico que asciende entre rocas más modernas; sus manantiales salinos se explotan desde hace milenios.'],
    ['Diapiro de Estella (Navarra)', 42.67, -2.03, 'dia', 'Diapiro de arcillas, yesos y sal del Triásico, con rocas subvolcánicas (ofitas) arrastradas.'],
    ['Sierra de Cantabria (Álava y La Rioja)', 42.63, -2.75, 'fal', 'Cabalgamiento: el borde de la cuenca vasco-cantábrica se ha desplazado hacia el sur por encima de los sedimentos de la depresión del Ebro.'],
    ['Falla de Alhama de Murcia (Lorca)', 37.68, -1.70, 'fal', 'Falla activa de desgarre con componente inversa; causó el terremoto de Lorca de 2011 (magnitud 5,1).'],
    ['Depresión del Guadalentín (Murcia)', 37.80, -1.48, 'fal', 'Depresión tectónica rellena de sedimentos, limitada por la falla de Alhama de Murcia.'],
    ['Fosa del Vallès-Penedès (Barcelona)', 41.50, 1.95, 'fal', 'Fosa tectónica (graben) del Neógeno, entre las cordilleras Litoral y Prelitoral.'],
    ['Sinclinal de Alhama de Aragón (Zaragoza)', 41.29, -1.89, 'ple', 'Pliegue sinclinal en calizas, fotografiado en el manual (fig. 7.10b).'],
    ['Peña Oroel (Huesca)', 42.52, -0.51, 'ple', 'Sinclinal colgado de conglomerados: el núcleo del sinclinal ha quedado en alto por la erosión.'],
    ['Sierra de Urbasa (Navarra)', 42.84, -2.13, 'ple', 'Gran sinclinal colgado de calizas del Paleoceno y el Eoceno.'],
    ['Sinclinal de Miranda-Treviño (Burgos y Álava)', 42.72, -2.75, 'ple', 'Cubeta sinclinal: en su centro afloran las rocas más modernas, del Terciario.'],
    ['Mármoles de Macael (Almería)', 37.33, -2.30, 'met', 'Mármoles blancos de la sierra de los Filabres, explotados desde la Antigüedad.'],
    ['Pizarras de Valdeorras (Ourense)', 42.40, -7.00, 'met', 'Pizarras del Ordovícico; España es el primer productor mundial de pizarra para tejados.'],
    ['Cap de Creus (Girona)', 42.32, 3.28, 'met', 'Esquistos y migmatitas de la orogenia varisca, cruzados por diques de pegmatita.'],
  ];
  return T;
})();
