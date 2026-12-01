/* ============================================================
   Tema 7 · utilidades comunes a los hubs 7a y 7b: descompresión
   de los datos, rejillas, escalas de color, mapas del mundo con
   el meridiano central elegible, placas (PB2002) y velocidades,
   y rotaciones (cuaterniones) para las reconstrucciones.
   Adaptado de common3.js y common4.js (Temas 3 y 4).
   ============================================================ */
const T7 = (() => {
  const T = {};
  const D2R = H.D2R, R2D = H.R2D;

  /* ---------- datos comprimidos (ver data/tema4/gt4.py) ---------- */
  const inflate = async (b64) => {
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const st = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'));
    return new Uint8Array(await new Response(st).arrayBuffer());
  };
  T.unz = async (e) => {
    const b = await inflate(e.z), n = e.n || 1;
    const i16 = e.f === 'i16', N = i16 ? b.length >> 1 : b.length, L = N / n, mod = i16 ? 65536 : 256;
    const d = i16 ? new Uint16Array(b.buffer, b.byteOffset, N) : b;
    const q = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const prev = e.p && i >= L ? q[i - L] : i ? q[i - 1] : 0;
      q[i] = (prev + d[i]) % mod;
    }
    const v = new Float32Array(N);
    if (i16) for (let i = 0; i < N; i++) { let x = q[i]; if (x > 32767) x -= 65536; v[i] = x === -32768 ? NaN : e.o + e.s * x; }
    else if (e.f === 'lut') for (let i = 0; i < N; i++) v[i] = q[i] === 255 ? NaN : e.t[q[i]];
    else if (e.f === 'sq') for (let i = 0; i < N; i++) v[i] = q[i] === 255 ? NaN : e.s * q[i] * q[i];
    else for (let i = 0; i < N; i++) v[i] = q[i] === 255 ? NaN : e.o + e.s * q[i];
    if (n === 1) return v;
    return Array.from({ length: n }, (_, k) => v.subarray(k * L, (k + 1) * L));
  };
  const walk = async (o) => {
    if (!o || typeof o !== 'object' || ArrayBuffer.isView(o)) return o;
    if (typeof o.z === 'string') return T.unz(o);
    for (const k of Object.keys(o)) o[k] = await walk(o[k]);
    return o;
  };
  const get = (n) => { try { return eval(n); } catch (e) { return null; } }; // eslint-disable-line no-eval
  T.NAMES = ['INTERIOR', 'CORTEZA', 'PLACAS', 'PALEO', 'SISMOS', 'VOLCANES', 'EDAD', 'RELIEVE7', 'IGN7', 'ROCAS', 'TIEMPO', 'ESTRUCT'];
  T.D = {};
  const start0 = H.start;
  H.start = () => {
    if (typeof DecompressionStream === 'undefined') {
      document.querySelector('main').innerHTML = '<div class="card"><h3>Navegador demasiado antiguo</h3><p>Este material necesita un navegador actualizado (Chrome, Edge o Firefox de 2023 en adelante, Safari 16.4 o posterior) para descomprimir sus datos.</p></div>';
      return;
    }
    for (const n of T.NAMES) T.D[n] = get(n);
    Promise.all(Object.values(T.D).map(walk)).then(() => { T.ready.forEach((f) => f()); start0(); }).catch((err) => {
      console.error(err);
      document.querySelector('main').innerHTML = `<div class="card"><h3>No se han podido cargar los datos</h3><p class="small">${err}</p></div>`;
    });
  };
  T.ready = [];

  /* ---------- rejillas: celdas centradas; lon0/lat0 = esquina superior izquierda ---------- */
  T.grid = (data, m) => {
    const { nx, ny, lon0, lat0, res } = m, wrap = Math.abs(nx * res - 360) < 1e-6;
    const g = { data, nx, ny, lon0, lat0, res, wrap };
    g.lonAt = (i) => lon0 + (i + 0.5) * res; g.latAt = (j) => lat0 - (j + 0.5) * res;
    g.cell = (lat, lon) => {
      let i = Math.floor(((lon - lon0) % 360 + 360) % 360 / res), j = Math.floor((lat0 - lat) / res);
      if (!wrap && (lon < lon0 || i >= nx)) return -1;
      i = Math.min(nx - 1, i); j = H.clamp(j, 0, ny - 1); return j * nx + i;
    };
    g.nearest = (lat, lon) => { const k = g.cell(lat, lon); return k < 0 ? NaN : data[k]; };
    g.at = (lat, lon) => {
      let fx = (lon - lon0) / res - 0.5, fy = (lat0 - lat) / res - 0.5;
      if (wrap) fx = ((fx % nx) + nx) % nx; else if (fx < -0.5 || fx > nx - 0.5) return NaN;
      if (fy < -0.5 || fy > ny - 0.5) return NaN;
      fy = H.clamp(fy, 0, ny - 1); if (!wrap) fx = H.clamp(fx, 0, nx - 1);
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const xa = wrap ? x0 % nx : x0, xb = wrap ? (x0 + 1) % nx : Math.min(nx - 1, x0 + 1), y1 = Math.min(ny - 1, y0 + 1);
      const c = [[data[y0 * nx + xa], (1 - tx) * (1 - ty)], [data[y0 * nx + xb], tx * (1 - ty)], [data[y1 * nx + xa], (1 - tx) * ty], [data[y1 * nx + xb], tx * ty]];
      let s = 0, w = 0; for (const [v, k] of c) if (v === v && k > 0) { s += v * k; w += k; }
      return w > 1e-6 ? s / w : NaN;
    };
    return g;
  };

  /* ---------- color ---------- */
  T.ramp = (stops) => (v) => {
    if (!(v === v)) return null;
    if (v <= stops[0][0]) return stops[0][1]; if (v >= stops[stops.length - 1][0]) return stops[stops.length - 1][1];
    for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const u = (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]); return H.mix(stops[i - 1][1], stops[i][1], u); }
  };
  T.css = (c, a) => (c ? (a == null ? `rgb(${c.map(Math.round).join(',')})` : `rgba(${c.map(Math.round).join(',')},${a})`) : 'transparent');
  T.LAND = [226, 214, 184]; T.SEA = [214, 228, 236];
  T.elevColor = T.ramp([[-8000, [12, 30, 74]], [-5500, [28, 58, 120]], [-4000, [48, 92, 160]], [-2500, [86, 140, 196]], [-1000, [138, 184, 222]], [-200, [180, 214, 236]], [0, [204, 230, 244]],
    [1, [150, 190, 128]], [300, [196, 212, 146]], [800, [226, 214, 158]], [1500, [204, 170, 120]], [3000, [166, 132, 104]], [4500, [200, 190, 182]], [6000, [250, 250, 250]]]);
  T.legendBar = (ramp, lo, hi, ticks, label, fmt = (v) => H.f(v)) => {
    const cv = H.h('canvas', { width: 300, height: 12, style: { width: '100%', height: '12px', borderRadius: '3px', border: '1px solid var(--line)' } });
    const x = cv.getContext('2d'); for (let i = 0; i < 300; i++) { x.fillStyle = T.css(ramp(lo + (hi - lo) * i / 299)); x.fillRect(i, 0, 1, 12); }
    const tk = H.h('div', { style: { position: 'relative', height: '16px', fontSize: '.74rem', color: 'var(--muted)' } });
    for (const t of ticks) tk.append(H.h('span', { style: { position: 'absolute', left: ((t - lo) / (hi - lo) * 100) + '%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' } }, fmt(t)));
    return H.h('div', { style: { maxWidth: '420px' } }, H.h('div', { class: 'small', style: { marginBottom: '2px' } }, label), cv, tk);
  };

  /* ---------- proyección equirrectangular con meridiano central elegible ---------- */
  /* bbox = [lonW, lonE, latS, latN]; lonE puede pasar de 180 (mapas centrados en el Pacífico) */
  T.wrapTo = (lon, w) => ((lon - w) % 360 + 360) % 360 + w;
  T.proj = (bbox, w, h) => {
    const [a, b, c, d] = bbox;
    const X = (lon) => (T.wrapTo(lon, a) - a) / (b - a) * w, Y = (lat) => (d - lat) / (d - c) * h;
    const Xu = (lon) => (lon - a) / (b - a) * w; // sin envolver (para trazos continuos)
    return { X, Y, Xu, inv: (x, y) => [d - y / h * (d - c), ((a + x / w * (b - a) + 540) % 360) - 180], bbox, w, h, span: b - a };
  };
  T.aspect = (bbox, regional = false) => { const [a, b, c, d] = bbox; return (d - c) / ((b - a) * (regional ? Math.cos((c + d) / 2 * D2R) : 1)); };
  T.landRaster = (P, w, h, colFn, maxW = 720) => {
    const RW = Math.min(maxW, Math.round(w)), RH = Math.max(1, Math.round(RW * h / w)), img = new ImageData(RW, RH);
    for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
      const [lat, lon] = P.inv((i + 0.5) * w / RW, (j + 0.5) * h / RH); const c = colFn(lat, lon) || T.SEA;
      const k = (j * RW + i) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = c[3] == null ? 255 : c[3];
    }
    const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; cv.getContext('2d').putImageData(img, 0, 0); return cv;
  };
  /* polilínea en coordenadas geográficas: corta donde salta de un borde al otro del mapa */
  T.path = (ctx, P, pts, move = true) => {
    let px = null;
    for (let i = 0; i < pts.length; i++) {
      const x = P.X(pts[i][1]), y = P.Y(pts[i][0]);
      if (px == null || Math.abs(x - px) > P.w / 2) { if (move || px != null) ctx.moveTo(x, y); else ctx.lineTo(x, y); } else ctx.lineTo(x, y);
      px = x;
    }
  };
  T.drawCoast = (ctx, P, opts = {}) => {
    ctx.save(); ctx.strokeStyle = opts.color || 'rgba(28,40,54,.55)'; ctx.lineWidth = opts.width || 0.7; ctx.beginPath();
    for (const poly of LAND) for (const ring of poly) { let px = null; for (let i = 0; i < ring.length; i += 2) { const x = P.X(ring[i]), y = P.Y(ring[i + 1]); if (px == null || Math.abs(x - px) > P.w / 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); px = x; } }
    ctx.stroke(); ctx.restore();
  };
  T.graticule = (ctx, P, step = 30, opts = {}) => {
    const [a, b, c, d] = P.bbox; ctx.save(); ctx.strokeStyle = opts.color || 'rgba(28,40,54,.13)'; ctx.lineWidth = 0.7; ctx.setLineDash([2, 3]);
    ctx.fillStyle = 'rgba(28,40,54,.55)'; ctx.font = '9.5px system-ui';
    for (let lon = Math.ceil(a / step) * step; lon <= b; lon += step) { const x = P.Xu(lon); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, P.h); ctx.stroke(); if (opts.labels !== false) { const l = ((lon + 540) % 360) - 180; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(Math.abs(l) + '°' + (l < 0 ? 'O' : l > 0 && l < 180 ? 'E' : ''), x, P.h - 2); } }
    for (let lat = Math.ceil(c / step) * step; lat <= d; lat += step) { const y = P.Y(lat); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(P.w, y); ctx.stroke(); if (opts.labels !== false) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(Math.abs(lat) + '°' + (lat < 0 ? 'S' : lat > 0 ? 'N' : ''), 3, y); } }
    ctx.restore();
  };
  /* mapa: opts.bbox, opts.color(lat, lon) → [r,g,b] (fondo), opts.after(ctx, P, w, h), opts.key() para la caché del ráster */
  T.map = (canvas, opts) => {
    const o = Object.assign({ bbox: [-180, 180, -80, 85], coast: true, grid: 30 }, opts);
    let cacheKey = null, raster = null;
    const asp = o.aspect || ((w) => w * T.aspect(o.bbox, o.regional));
    const st = H.autoCanvas(canvas, asp, (ctx, w, h) => {
      const P = T.proj(o.bbox, w, h); st.P = P;
      const key = (o.key ? o.key() : '') + '|' + w + 'x' + h + '|' + o.bbox.join(',');
      if (key !== cacheKey || !raster) {
        raster = T.landRaster(P, w, h, o.color || ((lat, lon) => (H.land(lat, lon) > 0.5 ? T.LAND : T.SEA)), o.rasterW || 720);
        cacheKey = key;
      }
      ctx.imageSmoothingEnabled = !o.pixelated; ctx.drawImage(raster, 0, 0, w, h);
      if (o.grid) T.graticule(ctx, P, o.grid, { labels: o.gridLabels });
      if (o.coast) T.drawCoast(ctx, P, { color: o.coastColor || 'rgba(28,40,54,.55)', width: o.coastWidth || 0.7 });
      if (o.after) o.after(ctx, P, w, h);
    });
    st.opts = o;
    st.invalidate = () => { cacheKey = null; st.redraw(); };
    st.setBBox = (b) => { o.bbox = b; cacheKey = null; st.refit(); };
    return st;
  };
  T.hover = (canvas, st, fn) => {
    const tip = H.h('div', { class: 'tooltip' });
    const add = () => { if (!canvas.parentElement) return setTimeout(add, 30); canvas.parentElement.append(tip); };
    add();
    const mv = (e) => {
      if (!st.P) return; const [x, y] = st.pos(e); const [lat, lon] = st.P.inv(x, y); const t = fn(lat, lon, x, y);
      if (!t) { tip.style.display = 'none'; return; }
      tip.innerHTML = t; tip.style.display = 'block'; tip.style.left = (x / st.w * 100) + '%'; tip.style.top = (y / st.h * 100) + '%';
      tip.style.transform = `translate(${x / st.w > 0.75 ? '-100%' : x / st.w < 0.25 ? '0' : '-50%'}, -120%)`;
    };
    canvas.addEventListener('mousemove', mv); canvas.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
    canvas.addEventListener('touchstart', mv, { passive: true });
    return tip;
  };
  T.marker = (ctx, x, y, label, col = '#b4531d') => {
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.stroke();
    if (label) { ctx.font = 'bold 11px system-ui'; ctx.textBaseline = 'bottom'; ctx.textAlign = x > ctx.canvas.width / (2 * (window.devicePixelRatio || 1)) ? 'right' : 'left'; ctx.lineWidth = 3; ctx.strokeText(label, x + (ctx.textAlign === 'right' ? -7 : 7), y - 4); ctx.fillText(label, x + (ctx.textAlign === 'right' ? -7 : 7), y - 4); }
    ctx.restore();
  };
  T.lonName = (lon) => { const l = ((lon + 540) % 360) - 180; return H.f(Math.abs(l), 0) + '° ' + (l < 0 ? 'O' : 'E'); };
  T.ll = (lat, lon, d = 1) => { const l = ((lon + 540) % 360) - 180; return `${H.f(Math.abs(lat), d)}° ${lat < 0 ? 'S' : 'N'}, ${H.f(Math.abs(l), d)}° ${l < 0 ? 'O' : 'E'}`; };
  T.n = (v, d = 0) => (v === v && v != null ? H.f(v, d).replace('-', '−') : '—');

  /* ---------- vectores y cuaterniones ---------- */
  T.xyz = (lat, lon) => { const p = lat * D2R, l = lon * D2R; return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]; };
  T.ll2 = (v) => [Math.asin(H.clamp(v[2], -1, 1)) * R2D, Math.atan2(v[1], v[0]) * R2D];
  T.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  T.dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  T.qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  T.qconj = (q) => [q[0], -q[1], -q[2], -q[3]];
  T.qrot = (q, v) => { // v' = q v q*
    const u = [q[1], q[2], q[3]], w = q[0];
    const t = T.cross(u, v).map((x) => 2 * x); const c = T.cross(u, t);
    return [v[0] + w * t[0] + c[0], v[1] + w * t[1] + c[1], v[2] + w * t[2] + c[2]];
  };
  T.slerp = (a, b, u) => {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; let bb = b;
    if (d < 0) { d = -d; bb = b.map((x) => -x); }
    if (d > 0.9995) { const r = a.map((x, i) => x + u * (bb[i] - x)); const n = Math.hypot(...r); return r.map((x) => x / n); }
    const th = Math.acos(d), s = Math.sin(th), k0 = Math.sin((1 - u) * th) / s, k1 = Math.sin(u * th) / s;
    return a.map((x, i) => k0 * x + k1 * bb[i]);
  };

  /* ---------- placas (PB2002) ---------- */
  T.plates = () => {
    if (T._pl) return T._pl;
    const D = T.D.PLACAS; if (!D) return null;
    const g = T.grid(D.grid.id, D.grid);
    const rv = (lat, lon, w) => { const L = lat * D2R, O = lon * D2R; return [Math.cos(L) * Math.cos(O) * w, Math.cos(L) * Math.sin(O) * w, Math.sin(L) * w]; };
    const pa = rv(...D.pa);
    const W = D.poles.map((p) => { const v = rv(...p); return [v[0] + pa[0], v[1] + pa[1], v[2] + pa[2]]; }); // °/Ma, marco NNR
    const xy = D.steps.xy, v = D.steps.v;
    const steps = [];
    for (let i = 0; i < D.steps.n; i++) steps.push({ x1: xy[0][i], y1: xy[1][i], x2: xy[2][i], y2: xy[3][i], c: D.steps.c[i], b: D.names[D.steps.b[i]], v: v[0][i], dv: v[1][i], rl: v[2][i], az: D.steps.az[i] });
    const pl = { D, g, W, steps, codes: D.codes, es: D.es };
    pl.at = (lat, lon) => { const k = g.nearest(lat, lon); return k === k ? k : -1; };
    pl.name = (k) => 'Placa ' + D.es[k];
    /* velocidad (mm/año, componentes este y norte) de la placa k en (lat, lon), en el marco NNR o respecto a la placa ref */
    pl.vel = (k, lat, lon, ref = -1) => {
      let w = W[k]; if (ref >= 0) w = [w[0] - W[ref][0], w[1] - W[ref][1], w[2] - W[ref][2]];
      const wr = w.map((x) => x * D2R / 1e6); // rad/año
      const L = lat * D2R, O = lon * D2R, r = [6371e6 * Math.cos(L) * Math.cos(O), 6371e6 * Math.cos(L) * Math.sin(O), 6371e6 * Math.sin(L)];
      const vv = T.cross(wr, r);
      const e = [-Math.sin(O), Math.cos(O), 0], n = [-Math.sin(L) * Math.cos(O), -Math.sin(L) * Math.sin(O), Math.cos(L)];
      const ve = T.dot(vv, e), vn = T.dot(vv, n);
      return { e: ve, n: vn, s: Math.hypot(ve, vn), az: (Math.atan2(ve, vn) * R2D + 360) % 360 };
    };
    /* tramo de límite más próximo */
    pl.nearestStep = (lat, lon) => {
      let best = null, bd = 1e9;
      for (const s of steps) { const d = H.haversine(lat, lon, (s.y1 + s.y2) / 2, (s.x1 + s.x2) / 2); if (d < bd) { bd = d; best = s; } }
      return { s: best, d: bd };
    };
    T._pl = pl; return pl;
  };
  T.CLS = {
    OSR: ['Dorsal oceánica', '#c2402e', 'divergente'], CRB: ['Rift continental', '#e08a2c', 'divergente'],
    SUB: ['Subducción', '#1f4e8b', 'convergente'], OCB: ['Convergente oceánico', '#5d7fb5', 'convergente'], CCB: ['Colisión continental', '#6b3fa0', 'convergente'],
    OTF: ['Falla transformante oceánica', '#2d8a4e', 'transformante'], CTF: ['Falla transformante continental', '#6aa84f', 'transformante'],
  };
  T.compass = (az) => ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'][Math.round(az / 22.5) % 16];
  T.drawBoundaries = (ctx, P, opts = {}) => {
    const pl = T.plates(); if (!pl) return;
    ctx.save(); ctx.lineCap = 'round';
    for (const cls of Object.keys(T.CLS)) {
      if (opts.only && !opts.only(cls)) continue;
      const ci = pl.D.cls.indexOf(cls);
      ctx.strokeStyle = opts.mono || T.CLS[cls][1]; ctx.lineWidth = opts.width || (cls === 'SUB' ? 2 : 1.5); ctx.beginPath();
      for (const s of pl.steps) {
        if (s.c !== ci) continue;
        const x1 = P.X(s.x1), x2 = P.X(s.x2); if (Math.abs(x1 - x2) > P.w / 2) continue;
        ctx.moveTo(x1, P.Y(s.y1)); ctx.lineTo(x2, P.Y(s.y2));
      }
      ctx.stroke();
      /* dientes en las zonas de subducción, hacia la placa que cabalga */
      if (cls === 'SUB' && opts.teeth !== false) {
        ctx.fillStyle = opts.mono || T.CLS.SUB[1];
        let acc = 0;
        for (const s of pl.steps) {
          if (s.c !== ci) continue;
          const x1 = P.X(s.x1), y1 = P.Y(s.y1), x2 = P.X(s.x2), y2 = P.Y(s.y2); if (Math.abs(x1 - x2) > P.w / 2) continue;
          const L = Math.hypot(x2 - x1, y2 - y1); acc += L; if (acc < (opts.toothEvery || 14)) continue; acc = 0;
          const [a, b] = s.b.split(/[\\/]/); const down = s.b.includes('\\') ? a : b;
          /* lado de la placa que cabalga: se prueba un punto a cada lado del tramo */
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1);
          const [la, lo] = P.inv(mx + nx * 6, my + ny * 6); const k = pl.at(la, lo);
          const sgn = pl.codes[k] === down ? -1 : 1, sz = opts.tooth || 3.2;
          ctx.beginPath(); ctx.moveTo(mx - (x2 - x1) / (L || 1) * sz, my - (y2 - y1) / (L || 1) * sz); ctx.lineTo(mx + (x2 - x1) / (L || 1) * sz, my + (y2 - y1) / (L || 1) * sz);
          ctx.lineTo(mx + sgn * nx * sz * 1.6, my + sgn * ny * sz * 1.6); ctx.closePath(); ctx.fill();
        }
      }
    }
    ctx.restore();
  };
  T.arrow = (ctx, x, y, dx, dy, col = '#1c2836', head = 5, width = 1.6) => {
    const L = Math.hypot(dx, dy); if (L < 1) return; const ux = dx / L, uy = dy / L;
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx - ux * head * 0.8, y + dy - uy * head * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx - ux * head - uy * head * 0.55, y + dy - uy * head + ux * head * 0.55); ctx.lineTo(x + dx - ux * head + uy * head * 0.55, y + dy - uy * head - ux * head * 0.55); ctx.closePath(); ctx.fill(); ctx.restore();
  };

  /* ---------- escala temporal (Carta Cronoestratigráfica Internacional de la ICS, v. 2026/06) ---------- */
  T.PERIODS = [['Cuaternario', 0, 2.58, [249, 249, 127]], ['Neógeno', 2.58, 23.04, [255, 230, 25]], ['Paleógeno', 23.04, 66.0, [253, 154, 82]],
    ['Cretácico', 66.0, 143.1, [127, 198, 78]], ['Jurásico', 143.1, 201.4, [52, 178, 201]], ['Triásico', 201.4, 251.902, [129, 43, 146]],
    ['Pérmico', 251.902, 298.9, [240, 64, 40]], ['Carbonífero', 298.9, 358.86, [103, 165, 153]], ['Devónico', 358.86, 419.62, [203, 140, 55]],
    ['Silúrico', 419.62, 443.1, [179, 225, 182]], ['Ordovícico', 443.1, 486.85, [0, 146, 112]], ['Cámbrico', 486.85, 538.8, [127, 160, 86]],
    ['Ediacárico', 538.8, 635, [254, 217, 106]]];
  T.ERAS = [['Cenozoico', 0, 66.0], ['Mesozoico', 66.0, 251.902], ['Paleozoico', 251.902, 538.8], ['Neoproterozoico', 538.8, 1000]];
  T.period = (t) => T.PERIODS.find((p) => t >= p[1] && t < p[2]) || T.PERIODS[T.PERIODS.length - 1];
  T.era = (t) => T.ERAS.find((p) => t >= p[1] && t < p[2]) || T.ERAS[T.ERAS.length - 1];

  /* ---------- paleogeografía (modelo de Merdith y otros, 2021) ---------- */
  T.paleo = () => {
    if (T._pg) return T._pg;
    const D = T.D.PALEO; if (!D) return null;
    const NP = D.pids.length, NT = D.times.length, Q = D.q;
    const q = (pi, j) => { const k = pi * NT + j; return [Q[0][k], Q[1][k], Q[2][k], Q[3][k]]; };
    const qAt = (pi, t) => { const f = t / (D.times[1] - D.times[0]); const j = Math.min(NT - 2, Math.floor(f)); return T.slerp(q(pi, j), q(pi, j + 1), H.clamp(f - j, 0, 1)); };
    const C = D.rings.z, rings = []; let k = 0;
    D.rings.n.forEach((n, i) => { const v = []; for (let m = 0; m < n; m++) v.push(T.xyz(C[1][k + m], C[0][k + m])); k += n; rings.push({ v, p: D.rings.p[i], b: D.rings.b[i], e: D.rings.e[i] }); });
    const pg = { D, rings, qAt };
    /* rota un punto (lat, lon) de la placa pi a la edad t (Ma); anchor: índice de placa que se deja fija */
    pg.rot = (pi, t, lat, lon, anchor = -1) => {
      let qq = qAt(pi, t); if (anchor >= 0) qq = T.qmul(T.qconj(qAt(anchor, t)), qq);
      return T.ll2(T.qrot(qq, T.xyz(lat, lon)));
    };
    /* dibuja las costas reconstruidas a la edad t (relleno) */
    pg.draw = (ctx, P, t, opts = {}) => {
      const cache = new Map();
      const qq = (pi) => { if (!cache.has(pi)) { let r = qAt(pi, t); if (opts.anchor >= 0) r = T.qmul(T.qconj(qAt(opts.anchor, t)), r); cache.set(pi, r); } return cache.get(pi); };
      ctx.save(); ctx.fillStyle = opts.fill || '#d9c08c'; ctx.strokeStyle = opts.stroke || 'rgba(120,96,60,.6)'; ctx.lineWidth = opts.lw || 0.5;
      const sx = P.w / P.span, W = P.w;
      for (const r of rings) {
        if (t > r.b + 1e-6 || t < r.e - 1e-6) continue;
        const Rq = qq(r.p); const pts = r.v.map((v) => T.ll2(T.qrot(Rq, v)));
        /* longitudes continuas */
        const lon = [pts[0][1]]; for (let i = 1; i < pts.length; i++) { let d = pts[i][1] - lon[i - 1]; d -= 360 * Math.round(d / 360); lon.push(lon[i - 1] + d); }
        const last = lon[lon.length - 1]; let dc = pts[0][1] - last; dc -= 360 * Math.round(dc / 360);
        const net = last + dc - lon[0]; /* ±360 si el anillo rodea un polo */
        const polar = Math.abs(net) > 180; const ml = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const base = T.wrapTo(lon[0], P.bbox[0]) - lon[0];
        const X = (L) => (L + base - P.bbox[0]) * sx;
        ctx.beginPath();
        if (!polar) {
          for (const off of [-360, 0, 360]) { for (let i = 0; i < pts.length; i++) { const x = X(lon[i] + off), y = P.Y(pts[i][0]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
        } else { /* anillo alrededor de un polo: recorrido continuo repetido y cierre por el polo */
          const yp = P.Y(ml < 0 ? -90 : 90); let x0 = null, xl = 0;
          for (const k of [-2, -1, 0, 1, 2]) for (let i = 0; i < pts.length; i++) { const x = X(lon[i] + k * net), y = P.Y(pts[i][0]); if (x0 == null) { ctx.moveTo(x, y); x0 = x; } else ctx.lineTo(x, y); xl = x; }
          ctx.lineTo(xl, yp); ctx.lineTo(x0, yp); ctx.closePath();
        }
        void W;
        ctx.fill(); if (opts.stroke !== false) ctx.stroke();
      }
      ctx.restore();
    };
    T._pg = pg; return pg;
  };
  return T;
})();
