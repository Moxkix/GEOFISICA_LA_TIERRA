/* ============================================================
   Tema 8 · utilidades: litologías, un modelo sencillo de
   evolución del relieve (incisión fluvial + vertientes, con la
   resistencia de cada roca), el bloque diagrama en perspectiva
   y los lugares de España y del mundo citados en el tema.
   ============================================================ */
T7.NAMES.push('PROV8', 'VOLC8', 'PERF8', 'DEM8');
const T8 = (() => {
  const T = {};
  /* ---------- litologías: color, resistencia a la incisión (K), difusión de vertientes (Kd), pendiente máxima (Sc) ---------- */
  T.LITH = {
    caliza: { n: 'Caliza', c: [196, 208, 222], K: 0.0025, Kd: 4, Sc: 4.0, p: 'caliza', hard: true },
    calizaF: { n: 'Caliza fisurada', c: [178, 194, 214], K: 0.015, Kd: 30, Sc: 2.5, p: 'caliza', hard: true },
    cuarcita: { n: 'Cuarcita', c: [236, 226, 204], K: 0.0018, Kd: 3, Sc: 4.0, p: 'arenisca', hard: true },
    arenisca: { n: 'Arenisca', c: [228, 200, 140], K: 0.004, Kd: 6, Sc: 3.0, p: 'arenisca', hard: true },
    conglomerado: { n: 'Conglomerado', c: [214, 186, 128], K: 0.003, Kd: 5, Sc: 3.5, p: 'conglomerado', hard: true },
    basalto: { n: 'Basalto (colada)', c: [92, 88, 92], K: 0.0018, Kd: 3, Sc: 4.0, p: 'basalto', hard: true },
    marga: { n: 'Marga', c: [190, 196, 168], K: 0.03, Kd: 260, Sc: 0.55, p: 'marga', hard: false },
    arcilla: { n: 'Arcilla', c: [176, 160, 138], K: 0.035, Kd: 300, Sc: 0.5, p: 'lutita', hard: false },
    pizarra: { n: 'Pizarra', c: [130, 132, 140], K: 0.028, Kd: 240, Sc: 0.6, p: 'lutita', hard: false },
    yeso: { n: 'Yeso', c: [236, 232, 220], K: 0.04, Kd: 300, Sc: 0.5, p: 'yeso', hard: false },
    zocalo: { n: 'Zócalo (granito y gneis)', c: [214, 170, 164], K: 0.004, Kd: 8, Sc: 3.0, p: 'granito', hard: true },
    ceniza: { n: 'Cenizas y lapilli', c: [150, 104, 96], K: 0.05, Kd: 340, Sc: 0.62, p: 'conglomerado', hard: false },
    aluvion: { n: 'Aluviones y sedimentos recientes', c: [232, 214, 176], K: 0.045, Kd: 320, Sc: 0.45, p: 'arenisca', hard: false },
  };
  /* números según la RAE: sin separador hasta cuatro cifras; espacio fino a partir de cinco */
  H.f = (x, d = 0) => { const v = Number(x); if (!isFinite(v)) return '—'; const s = Math.abs(v).toFixed(d).split('.'); const ent = s[0].length > 4 ? s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') : s[0]; return (v < 0 && +s.join('.') ? '−' : '') + ent + (s[1] ? ',' + s[1] : ''); };
  T.hexA = (hx, a = 1) => `rgba(${parseInt(hx.slice(1, 3), 16)},${parseInt(hx.slice(3, 5), 16)},${parseInt(hx.slice(5, 7), 16)},${a})`;
  T.css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
  T.lithLabel = (k) => `${T.LITH[k].n} · ${T.LITH[k].hard ? 'dura' : 'blanda'}`;

  /* generador pseudoaleatorio con semilla y ruido suave */
  T.rng = (seed = 1) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  T.noise = (nx, ny, seed = 3, oct = 3) => {
    const r = T.rng(seed), out = new Float32Array(nx * ny);
    for (let o = 0; o < oct; o++) {
      const g = 3 + o * 4, gx = g + 1, gy = Math.round(g * ny / nx) + 2, G = new Float32Array(gx * gy).map(() => r() * 2 - 1), amp = 1 / (1 + o * 1.6);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const fx = i / (nx - 1) * (gx - 1.001), fy = j / (ny - 1) * (gy - 1.001), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
        const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
        const v = G[y0 * gx + x0] * (1 - sx) * (1 - sy) + G[y0 * gx + x0 + 1] * sx * (1 - sy) + G[(y0 + 1) * gx + x0] * (1 - sx) * sy + G[(y0 + 1) * gx + x0 + 1] * sx * sy;
        out[j * nx + i] += v * amp;
      }
    }
    return out;
  };

  /* ---------- montículo binario para el relleno de depresiones (priority-flood) ---------- */
  const heap = () => {
    const k = [], v = [];
    return {
      size: () => k.length,
      push(key, val) { k.push(key); v.push(val); let i = k.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= k[i]) break; [k[p], k[i]] = [k[i], k[p]]; [v[p], v[i]] = [v[i], v[p]]; i = p; } },
      pop() { const top = v[0], lk = k.pop(), lv = v.pop(); if (k.length) { k[0] = lk; v[0] = lv; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < k.length && k[a] < k[m]) m = a; if (b < k.length && k[b] < k[m]) m = b; if (m === i) break; [k[m], k[i]] = [k[i], k[m]]; [v[m], v[i]] = [v[i], v[m]]; i = m; } } return top; },
    };
  };

  /* ---------- modelo de evolución del relieve ----------
     o = { nx, ny, Lx, Ly (m), z0(x, y) → cota inicial, lith(x, y, z) → clave de T.LITH,
           outlets: ['front','back','left','right'] (bordes por donde sale el agua), base(t) → cota del nivel de base,
           uplift(x, y, t) → levantamiento por paso (m), steps, save: [pasos que se guardan], m (exponente del área) }
     Incisión: ley de la potencia fluvial (E = K·A^m·S), resuelta de forma implícita (Braun y Willett, 2013);
     vertientes: difusión con el coeficiente de la roca aflorante y pendiente máxima de cada roca (cornisas y taludes). */
  T.lem = (o) => {
    const nx = o.nx, ny = o.ny, N = nx * ny, dx = o.Lx / nx, dy = o.Ly / ny, m = o.m ?? 0.5;
    const X = (i) => (i + 0.5) * dx, Y = (j) => (j + 0.5) * dy;
    const z = new Float64Array(N);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) z[j * nx + i] = o.z0(X(i), Y(j));
    const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    const ND = NB.map(([a, b]) => Math.hypot(a * dx, b * dy));
    const outlet = new Uint8Array(N), out = new Set(o.outlets || ['front']);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if ((out.has('front') && j === 0) || (out.has('back') && j === ny - 1) || (out.has('left') && i === 0) || (out.has('right') && i === nx - 1)) outlet[j * nx + i] = 1;
    if (o.outletMask) for (let k = 0; k < N; k++) outlet[k] = o.outletMask(k % nx, Math.floor(k / nx)) ? 1 : outlet[k];
    const rec = new Int32Array(N), rd = new Float64Array(N), A = new Float64Array(N), order = new Int32Array(N), L = new Array(N), filled = new Uint8Array(N);
    const lithAt = () => { for (let k = 0; k < N; k++) L[k] = o.lith(X(k % nx), Y(Math.floor(k / nx)), z[k] - 0.5); };
    const frames = [], save = new Set(o.save || [0, o.steps]);
    const snap = (t) => { lithAt(); frames.push({ t, z: Float32Array.from(z), A: Float32Array.from(A), L: L.slice(), rec: Int32Array.from(rec) }); };
    const cellA = dx * dy;
    for (let t = 0; t <= o.steps; t++) {
      if (t > 0) {
        if (o.uplift) for (let k = 0; k < N; k++) if (!outlet[k]) z[k] += o.uplift(X(k % nx), Y(Math.floor(k / nx)), t);
        if (o.baseRate) {
          /* el desagüe se encaja según la dureza de la roca en la que está (nivel de base local) */
          for (let k = 0; k < N; k++) if (outlet[k]) { const l = o.lith(X(k % nx), Y(Math.floor(k / nx)), z[k] - 0.5); z[k] = Math.max(o.baseMin ?? -1e9, z[k] - o.baseRate * Math.min(1, T.LITH[l].K / 0.03)); }
        } else {
          const bz = o.base ? o.base(t) : 0;
          for (let k = 0; k < N; k++) if (outlet[k]) z[k] = Math.min(z[k], bz);
        }
      }
      /* relleno de depresiones y orden de drenaje (del desagüe hacia arriba) */
      filled.fill(0); const hp = heap(); let n = 0;
      for (let k = 0; k < N; k++) if (outlet[k]) { hp.push(z[k], k); filled[k] = 1; rec[k] = k; rd[k] = 1; }
      while (hp.size()) {
        const k = hp.pop(); order[n++] = k; const i = k % nx, j = (k - i) / nx;
        for (let q = 0; q < 8; q++) {
          const a = i + NB[q][0], b = j + NB[q][1]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const kk = b * nx + a; if (filled[kk]) continue;
          filled[kk] = 1; if (z[kk] <= z[k]) z[kk] = z[k] + 1e-3 * ND[q]; hp.push(z[kk], kk);
        }
      }
      /* receptor: el vecino más bajo según la máxima pendiente */
      for (let k = 0; k < N; k++) {
        if (outlet[k]) continue; const i = k % nx, j = (k - i) / nx; let best = -1, bs = 0, bd = 1;
        for (let q = 0; q < 8; q++) { const a = i + NB[q][0], b = j + NB[q][1]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const kk = b * nx + a; const s = (z[k] - z[kk]) / ND[q]; if (s > bs) { bs = s; best = kk; bd = ND[q]; } }
        rec[k] = best < 0 ? k : best; rd[k] = bd;
      }
      for (let k = 0; k < N; k++) A[k] = cellA;
      for (let q = N - 1; q >= 0; q--) { const k = order[q]; if (rec[k] !== k) A[rec[k]] += A[k]; }
      if (t === 0) { snap(0); continue; }
      lithAt();
      /* incisión implícita, del desagüe hacia arriba */
      const ks = o.K ?? 1;
      for (let q = 0; q < N; q++) {
        const k = order[q]; if (outlet[k] || rec[k] === k) continue; const r = rec[k];
        const F = T.LITH[L[k]].K * ks * Math.pow(A[k], m) / rd[k];
        const zn = (z[k] + F * z[r]) / (1 + F); z[k] = Math.max(zn, z[r] + 1e-4);
      }
      /* difusión de vertientes */
      const dz = new Float64Array(N), kd = o.Kd ?? 1;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i; if (outlet[k]) continue;
        for (const [a, b, d2] of [[1, 0, dx * dx], [-1, 0, dx * dx], [0, 1, dy * dy], [0, -1, dy * dy]]) {
          const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue; const kk = jj * nx + ii;
          const hi = z[kk] > z[k] ? kk : k, c = Math.min(0.22, T.LITH[L[hi]].Kd * kd / d2);
          dz[k] += c * (z[kk] - z[k]);
        }
      }
      for (let k = 0; k < N; k++) z[k] += dz[k];
      /* pendiente máxima: derrubios al pie de las cornisas */
      for (let pass = 0; pass < 2; pass++) for (let k = 0; k < N; k++) {
        if (outlet[k]) continue; const i = k % nx, j = (k - i) / nx, Sc = T.LITH[o.lith(X(i), Y(j), z[k] - 0.5)].Sc;
        for (let q = 0; q < 8; q++) { const a = i + NB[q][0], b = j + NB[q][1]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const kk = b * nx + a; const lim = z[kk] + Sc * ND[q]; if (z[k] > lim) z[k] = lim; }
      }
      if (save.has(t)) snap(t);
    }
    return { frames, nx, ny, dx, dy, Lx: o.Lx, Ly: o.Ly, lith: o.lith, X, Y };
  };
  /* una imagen intermedia entre dos guardadas (para un deslizador continuo) */
  T.frameAt = (M, f) => {
    const n = M.frames.length - 1, a = H.clamp(Math.floor(f), 0, n), b = Math.min(n, a + 1), u = H.clamp(f - a, 0, 1);
    if (u < 1e-3 || a === b) return M.frames[a];
    const A = M.frames[a], B = M.frames[b], z = new Float32Array(A.z.length);
    for (let k = 0; k < z.length; k++) z[k] = A.z[k] + (B.z[k] - A.z[k]) * u;
    const L = []; for (let k = 0; k < z.length; k++) L.push(M.lith(M.X(k % M.nx), M.Y(Math.floor(k / M.nx)), z[k] - 0.5));
    return { t: A.t + (B.t - A.t) * u, z, A: u < 0.5 ? A.A : B.A, L, rec: u < 0.5 ? A.rec : B.rec };
  };

  /* ---------- bloque diagrama en perspectiva caballera ----------
     get() → { M (modelo), F (imagen), ve (exageración vertical), zBot (cota de la base), rivers (umbral de área en m²) }
     after(ctx, P) para superponer rótulos; P(x, y, z) → píxeles. */
  T.block = (canvas, get, after, aspect = 0.62) => {
    const st = H.autoCanvas(canvas, (w) => Math.min(520, Math.max(220, w * aspect)), (ctx, w, h) => {
      const g = get(); if (!g) return; const { M, F } = g, nx = M.nx, ny = M.ny, ve = g.ve || 3, zb = g.zBot ?? 0;
      let zmax = -1e9; for (let k = 0; k < F.z.length; k++) zmax = Math.max(zmax, F.z[k]); zmax = Math.max(zmax, g.zTop ?? zmax);
      const cx = 0.55, sy = 0.42; // desplazamiento oblicuo del eje y
      const W = M.Lx + cx * M.Ly, Hh = (zmax - zb) * ve + sy * M.Ly;
      const s = Math.min((w - 20) / W, (h - 18) / Hh), ox = (w - W * s) / 2, oy = h - 8;
      const P = (x, y, z) => [ox + (x + cx * y) * s, oy - ((z - zb) * ve + sy * y) * s];
      ctx.clearRect(0, 0, w, h);
      const Z = (i, j) => F.z[H.clamp(j, 0, ny - 1) * nx + H.clamp(i, 0, nx - 1)];
      /* cotas en los vértices (medias de las celdas vecinas) */
      const V = (i, j) => (Z(i - 1, j - 1) + Z(i, j - 1) + Z(i - 1, j) + Z(i, j)) / 4;
      const vx = (i) => i * M.dx, vy = (j) => j * M.dy;
      const light = [-0.55, 0.45, 0.7]; const ln = Math.hypot(...light);
      /* superficie: de atrás hacia delante */
      for (let j = ny - 1; j >= 0; j--) for (let i = 0; i < nx; i++) {
        const k = j * nx + i, z00 = V(i, j), z10 = V(i + 1, j), z01 = V(i, j + 1), z11 = V(i + 1, j + 1);
        const gx = ((z10 + z11) - (z00 + z01)) / (2 * M.dx) * 1.6, gy = ((z01 + z11) - (z00 + z10)) / (2 * M.dy) * 1.6;
        const nn = Math.hypot(gx, gy, 1), sh = H.clamp(0.5 + 0.62 * ((-gx * light[0] - gy * light[1] + light[2]) / (nn * ln)), 0.35, 1.12);
        const c = (g.color ? g.color(k, F.z[k]) : (T.LITH[F.L[k]] || T.LITH.marga).c).map((v) => v * sh);
        const p = [P(vx(i), vy(j), z00), P(vx(i + 1), vy(j), z10), P(vx(i + 1), vy(j + 1), z11), P(vx(i), vy(j + 1), z01)];
        ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let q = 1; q < 4; q++) ctx.lineTo(p[q][0], p[q][1]); ctx.closePath();
        ctx.fillStyle = `rgb(${c.map(Math.round)})`; ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
      }
      /* caras: frontal (y = 0) y lateral derecha (x = Lx), con la serie de capas */
      const face = (n, pos, top, shade) => {
        for (let q = 0; q < n; q++) {
          const a = pos(q), b = pos(q + 1), ta = top(q), tb = top(q + 1), zt = Math.max(ta, tb);
          ctx.save(); ctx.beginPath(); ctx.moveTo(...P(a[0], a[1], zb)); ctx.lineTo(...P(b[0], b[1], zb)); ctx.lineTo(...P(b[0], b[1], tb)); ctx.lineTo(...P(a[0], a[1], ta)); ctx.closePath(); ctx.clip();
          const nz = Math.max(2, Math.ceil((zt - zb) * ve * s / 2)), step = (zt - zb) / nz, xm = (a[0] + b[0]) / 2, ym = (a[1] + b[1]) / 2;
          let r = 0;
          while (r < nz) {
            const key = M.lith(xm, ym, zb + (r + 0.5) * step); let r2 = r + 1;
            while (r2 < nz && M.lith(xm, ym, zb + (r2 + 0.5) * step) === key) r2++;
            const p1 = P(a[0], a[1], zb + r * step - 0.5), p2 = P(b[0], b[1], zb + r * step - 0.5), p3 = P(b[0], b[1], zb + r2 * step + 0.5), p4 = P(a[0], a[1], zb + r2 * step + 0.5);
            ctx.beginPath(); ctx.moveTo(p1[0] - 0.6, p1[1]); ctx.lineTo(p2[0] + 0.6, p2[1]); ctx.lineTo(p3[0] + 0.6, p3[1]); ctx.lineTo(p4[0] - 0.6, p4[1]); ctx.closePath();
            ctx.fillStyle = T7R.pattern(ctx, T.LITH[key].p); ctx.fill(); ctx.fillStyle = T.css(T.LITH[key].c, 0.55); ctx.fill();
            if (shade) { ctx.fillStyle = 'rgba(20,20,30,.14)'; ctx.fill(); }
            r = r2;
          }
          ctx.restore();
        }
      };
      if (g.faces === false) {
        const plain = (n, pos, top, col) => { ctx.beginPath(); ctx.moveTo(...P(...pos(0), zb)); for (let q = 0; q <= n; q++) ctx.lineTo(...P(...pos(q), top(q))); ctx.lineTo(...P(...pos(n), zb)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
        plain(nx, (q) => [q * M.dx, 0], (q) => V(q, 0), '#cdbfa6'); plain(ny, (q) => [M.Lx, q * M.dy], (q) => V(nx, q), '#b3a68f');
      } else {
        face(nx, (q) => [q * M.dx, 0], (q) => V(q, 0), false);
        face(ny, (q) => [M.Lx, q * M.dy], (q) => V(nx, q), true);
      }
      /* contorno del bloque */
      ctx.strokeStyle = 'rgba(28,40,54,.8)'; ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(...P(0, 0, V(0, 0))); ctx.lineTo(...P(0, 0, zb)); ctx.lineTo(...P(M.Lx, 0, zb)); ctx.lineTo(...P(M.Lx, M.Ly, zb)); ctx.lineTo(...P(M.Lx, M.Ly, V(nx, ny)));
      ctx.moveTo(...P(M.Lx, 0, zb)); ctx.lineTo(...P(M.Lx, 0, V(nx, 0))); ctx.stroke();
      /* ríos */
      if (g.rivers) {
        ctx.strokeStyle = 'rgba(31,111,139,.9)'; ctx.lineCap = 'round';
        for (let k = 0; k < F.z.length; k++) {
          if (F.A[k] < g.rivers) continue; const r = F.rec[k]; if (r === k) continue; const i = k % nx, j = (k - i) / nx, i2 = r % nx, j2 = (r - i2) / nx;
          ctx.lineWidth = H.clamp(Math.log10(F.A[k] / g.rivers) * 2.2 + 1, 1, 4.5);
          ctx.beginPath(); ctx.moveTo(...P(M.X(i), M.Y(j), F.z[k] + 1)); ctx.lineTo(...P(M.X(i2), M.Y(j2), F.z[r] + 1)); ctx.stroke();
        }
      }
      st.P = P; st.s = s;
      if (after) after(ctx, P, w, h, g);
    });
    return st;
  };
  /* leyenda de rocas (texto + muestra con trama, para no depender solo del color) */
  T.legend = (keys) => {
    const d = H.h('div', { class: 'legend', role: 'list', 'aria-label': 'Leyenda de rocas' });
    for (const k of keys) {
      const c = document.createElement('canvas'); c.width = 28; c.height = 16; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'width:28px;height:16px;border:1px solid #888;border-radius:3px;vertical-align:middle;margin-right:5px';
      const x = c.getContext('2d'); x.fillStyle = T7R.pattern(x, T.LITH[k].p); x.fillRect(0, 0, 28, 16); x.fillStyle = T.css(T.LITH[k].c, 0.55); x.fillRect(0, 0, 28, 16);
      d.append(H.h('span', { role: 'listitem' }, c, T.lithLabel(k)));
    }
    return d;
  };
  /* rótulo con fondo blanco en el canvas */
  T.tag = (ctx, x, y, txt, opt = {}) => {
    ctx.save(); ctx.font = (opt.bold ? 'bold ' : '') + (opt.size || 11) + 'px system-ui,sans-serif'; const w = ctx.measureText(txt).width + 8, hh = (opt.size || 11) + 6;
    const al = opt.align || 'center', cw = ctx.canvas.width / (window.devicePixelRatio > 1 ? Math.min(2, window.devicePixelRatio) : 1); let x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; x0 = H.clamp(x0, 2, cw - w - 2); y = Math.max(2, y);
    if (opt.line) { ctx.strokeStyle = opt.lineColor || 'rgba(28,40,54,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(opt.line[0], opt.line[1]); ctx.lineTo(x, y + hh / 2); ctx.stroke(); }
    ctx.fillStyle = opt.bg || 'rgba(255,255,255,.92)'; ctx.strokeStyle = opt.border || 'rgba(28,40,54,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x0, y, w, hh, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = opt.color || '#1c2836'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, x0 + 4, y + hh / 2 + 0.5); ctx.restore();
  };
  /* componentes conexas de una máscara (4 vecinos) */
  T.components = (mask, nx, ny) => {
    const lab = new Int32Array(nx * ny).fill(-1), comps = [];
    for (let k = 0; k < nx * ny; k++) {
      if (!mask[k] || lab[k] >= 0) continue; const c = { cells: [], id: comps.length }; const st = [k]; lab[k] = c.id;
      while (st.length) { const q = st.pop(); c.cells.push(q); const i = q % nx, j = (q - i) / nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue; const kk = jj * nx + ii; if (mask[kk] && lab[kk] < 0) { lab[kk] = c.id; st.push(kk); } } }
      comps.push(c);
    }
    return { comps, lab };
  };

  /* ---------- lugares del tema: [nombre, lat, lon, categoría, texto, clave del relieve real (DEM8) o null] ---------- */
  T.CAT = {
    hor: ['Relieve horizontal', '#b4531d', 'horizontal'], cue: ['Cuestas y crestas', '#8a6d1f', 'cuestas'], ple: ['Relieve plegado', '#2d7a4c', 'plegado'],
    apa: ['Relieve apalachense', '#5b3a6e', 'apalachense'], fal: ['Relieve fallado', '#1f6f8b', 'fallado'], vol: ['Relieve volcánico', '#c2402e', 'volcanico'],
  };
  T.SITES = [
    ['Cerro testigo de Hita (Guadalajara)', 40.822, -3.050, 'hor', 'Cerro testigo coronado por las calizas del páramo, aislado por la erosión delante del frente de la Alcarria (fig. 8.7b del manual).', 'hita'],
    ['La Alcarria (Brihuega, Guadalajara)', 40.73, -2.87, 'hor', 'Páramos de caliza del Mioceno separados por valles en cornisa: cornisa de caliza arriba y talud de margas y yesos abajo.', 'alcarria'],
    ['Páramos del Duero (Valladolid y Palencia)', 41.70, -4.55, 'hor', 'Páramos de Torozos y Cerrato: plataformas de caliza «de los páramos» sobre margas, con cuestas en sus bordes.', null],
    ['Castildetierra, Bardenas Reales (Navarra)', 42.20, -1.50, 'hor', 'Cerros testigo y antecerros en arcillas y areniscas casi horizontales: la arenisca protege la cima.', 'bardenas'],
    ['Muela de Borja (Zaragoza)', 41.80, -1.62, 'hor', 'Muela: plataforma aislada de calizas del Mioceno que domina el valle del Ebro.', null],
    ['Las Loras (Burgos y Palencia)', 42.78, -4.17, 'ple', 'Sinclinales colgados de calizas del Cretácico, como Peña Amaya, rodeados de cuestas: un relieve plegado invertido. El manual muestra sus cuestas (fig. 8.9a).', 'loras'],
    ['Cuestas de Sepúlveda (Segovia)', 41.30, -3.75, 'cue', 'Calizas del Cretácico inclinadas en el borde norte del Sistema Central, con hoces como la del Duratón.', 'sepulveda'],
    ['Montes Obarenes (Burgos)', 42.68, -3.20, 'cue', 'Crestas de calizas muy inclinadas, casi verticales, en el frente de la sierra.', null],
    ['Sierra Salvada (Álava y Burgos)', 43.02, -3.07, 'cue', 'Frente de cuesta de calizas del Cretácico: una cornisa de varios cientos de metros sobre el valle de Ayala y la depresión de Orduña.', null],
    ['Desfiladero de Pancorbo (Burgos)', 42.63, -3.11, 'ple', 'Cluse: el río Oroncillo y las vías de comunicación atraviesan las crestas calizas de los Obarenes.', 'pancorbo'],
    ['Hoces de Lumbier y Arbayún (Navarra)', 42.64, -1.28, 'ple', 'Cluses: los ríos Irati y Salazar cortan en estrechos cañones la sierra de Leire.', 'lumbier'],
    ['Sinclinal colgado de San Donato (Navarra)', 42.88, -1.97, 'ple', 'Relieve invertido sobre el corredor de la Barranca (Huarte-Araquil), citado por el manual.', 'sandonato'],
    ['Peña Oroel (Huesca)', 42.52, -0.52, 'ple', 'Sinclinal colgado de conglomerados sobre la depresión de Jaca, citado por el manual.', 'oroel'],
    ['Sinclinal colgado de Alhama de Aragón (Zaragoza)', 41.29, -1.89, 'ple', 'El sinclinal en calizas de la fig. 8.16 del manual, a mayor altura que los valles abiertos en los anticlinales.', 'alhama'],
    ['Sierras de Urbasa y Andía (Navarra)', 42.83, -2.10, 'ple', 'Gran sinclinal colgado: una plataforma de calizas a unos 1000 m limitada por escarpes de más de 400 m.', 'urbasa'],
    ['Sierra de Cantabria (Álava y La Rioja)', 42.60, -2.62, 'ple', 'Frente de un cabalgamiento: las calizas del Cretácico montan sobre el Terciario del valle del Ebro. Escarpe de frente de corrimiento.', 'cantabria'],
    ['Manto del Esla (León)', 42.80, -5.03, 'ple', 'Manto de corrimiento varisco de la fig. 8.18: el autóctono de Valdoré bajo el manto, con ventanas y klippes.', 'esla'],
    ['Sierras de las Villuercas (Cáceres)', 39.47, -5.38, 'apa', 'Relieve apalachense clásico: crestas de cuarcita armoricana del Ordovícico de igual altura y surcos de pizarras.', 'villuercas'],
    ['Montes de Toledo (Toledo y Ciudad Real)', 39.45, -4.20, 'apa', 'Crestas de cuarcita sobre una superficie de erosión levantada, entre surcos y rañas.', null],
    ['Sierra do Courel (Lugo)', 42.60, -7.15, 'apa', 'Relieve apalachense clásico del noroeste: crestas de cuarcita y valles en pizarras paleozoicas, plegadas en la orogenia varisca.', null],
    ['Sierra de Gredos y valle del Tiétar (Ávila)', 40.25, -5.15, 'fal', 'Bloque levantado del Sistema Central: un escarpe de falla de más de 1500 m sobre la fosa del Tiétar. Los bloques se levantaron por fallas inversas en la compresión alpina, pero su morfología es la de horsts y fosas.', 'gredos'],
    ['Sierra de la Tercia y falla de Alhama de Murcia (Murcia)', 37.73, -1.55, 'fal', 'Falla activa: facetas triangulares en el frente de la sierra sobre la depresión del Guadalentín.', 'alhamamurcia'],
    ['Fosa del Vallès-Penedès (Barcelona)', 41.50, 1.95, 'fal', 'Fosa tectónica (graben) del Neógeno entre las cordilleras Litoral y Prelitoral.', null],
    ['Diapiro de Añana (Álava)', 42.80, -2.98, 'ple', 'Diapiro de sal, una estructura de los orógenos que perfora los pliegues: depresión central, porque la sal y las arcillas se erosionan antes que la cobertera que atraviesan.', 'anana'],
    ['Teide y caldera de Las Cañadas (Tenerife)', 28.27, -16.64, 'vol', 'Estratovolcán de 3715 m dentro de una caldera de unos 16 × 9 km; coladas de basaltos y fonolitas.', 'teide'],
    ['Caldera de Taburiente (La Palma)', 28.72, -17.88, 'vol', 'Gran depresión de unos 8 km de diámetro abierta por la erosión y los deslizamientos en un volcán en escudo.', 'taburiente'],
    ['Tajogaite (La Palma)', 28.61, -17.87, 'vol', 'Cono de la erupción de 2021, de tipo estromboliano: 85 días de actividad y coladas que llegaron al mar.', 'tajogaite'],
    ['Roque Cano y Roque de Agando (La Gomera)', 28.20, -17.24, 'vol', 'Necks: rellenos de lava de antiguas chimeneas que la erosión ha dejado en resalte. En la costa norte, Los Órganos (disyunción columnar).', 'rocacano'],
    ['Zona volcánica de la Garrotxa (Girona)', 42.16, 2.52, 'vol', 'Conos estrombolianos (Croscat) y freatomagmáticos (cráter de Santa Margarida) y coladas basálticas encajadas en los valles del Fluvià.', 'garrotxa'],
    ['Campo de Calatrava (Ciudad Real)', 38.86, -3.87, 'vol', 'Cientos de pequeños conos y maares; algunas coladas han quedado colgadas sobre los valles (inversión del relieve).', 'calatrava'],
    ['Cabo de Gata (Almería)', 36.80, -2.10, 'vol', 'Volcanes andesíticos y dacíticos del Mioceno, domos y diques erosionados; disyunción columnar en Punta Baja.', 'gata'],
    ['Timanfaya (Lanzarote)', 29.01, -13.75, 'vol', 'Erupción fisural de 1730-1736: decenas de conos alineados sobre fracturas y extensos campos de lava.', null],
  ];
  T.WORLD = {
    apalaches: ['Valley and Ridge (Apalaches, Pensilvania)', 40.55, -77.55, 'apa', 'El relieve que dio nombre al tipo: crestas de areniscas y cuarcitas de igual altura y valles en pizarras, cortadas por water gaps.'],
    teton: ['Falla de Teton (Wyoming, EE. UU.)', 43.75, -110.80, 'fal', 'Escarpe de falla normal de unos 2000 m, el de la fig. 8.20a.'],
    cotedor: ["Côte d'Or (Borgoña, Francia)", 47.10, 4.85, 'fal', 'La montaña borgoñona de la fig. 8.24: plataformas escalonadas entre fallas sobre la llanura del Saona.'],
    shiprock: ['Ship Rock (Nuevo México, EE. UU.)', 36.69, -108.84, 'vol', 'Neck de unos 480 m de altura con diques radiales que la erosión ha dejado como murallas.'],
    maunaloa: ['Mauna Loa (Hawái)', 19.47, -155.60, 'vol', 'Volcán en escudo, el tipo hawaiano: más de 4000 m sobre el mar y unos 9 km desde el fondo oceánico.'],
    etna: ['Etna (Sicilia)', 37.75, 15.00, 'vol', 'Estratovolcán de unos 3400 m con actividad estromboliana frecuente y la depresión del Valle del Bove.'],
  };

  /* ---------- relieve real (Copernicus DEM GLO-30, exportado con gee/tema8_relieves.js) ---------- */
  T.elev = (z, lo, hi) => { const t = H.clamp((z - lo) / Math.max(1, hi - lo), 0, 1); const st = [[0, [94, 140, 84]], [0.25, [160, 180, 110]], [0.5, [214, 198, 140]], [0.75, [184, 142, 104]], [1, [242, 238, 232]]]; let i = 0; while (i < st.length - 2 && st[i + 1][0] < t) i++; const [a, A] = st[i], [b, B] = st[i + 1]; return H.mix(A, B, (t - a) / (b - a)); };
  /* relieve real: el mar (cota ≤ 1 m en los lugares costeros) en azul */
  T.elevMar = (z, lo, hi) => (lo <= 1 && z <= 1 ? [86, 134, 178] : T.elev(z, Math.max(lo, 0), hi));
  T.realModel = (key, n = 100) => {
    const d = typeof DEM8 !== 'undefined' && DEM8 && DEM8[key]; if (!d) return null;
    if (!d.z && d.b) { /* 8 bits en base64: z = o + q·s; 255 = sin dato */
      const bin = atob(d.b), z8 = new Float32Array(bin.length);
      for (let i = 0; i < bin.length; i++) { const q = bin.charCodeAt(i); z8[i] = q === 255 ? NaN : d.o + q * d.s; }
      d.z = z8;
    }
    if (!d.z) return null;
    const N = d.n, f = N / n, z = new Float32Array(n * n); let lo = 1e9, hi = -1e9;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let s = 0, c = 0; for (let b = 0; b < f; b++) for (let a = 0; a < f; a++) { const v = d.z[(Math.floor(j * f) + b) * N + Math.floor(i * f) + a]; if (isFinite(v)) { s += v; c++; } }
      /* las filas del DEM van de norte a sur; en el bloque, j = 0 es el borde sur (delante) */
      const v = c ? s / c : 0; z[(n - 1 - j) * n + i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
    const L = d.km * 1000;
    return { M: { nx: n, ny: n, dx: L / n, dy: L / n, Lx: L, Ly: L, X: (i) => (i + 0.5) * L / n, Y: (j) => (j + 0.5) * L / n, lith: () => 'zocalo' }, F: { z, A: new Float32Array(n * n), L: [], rec: new Int32Array(n * n) }, lo, hi, d };
  };
  T.siteInfo = (key) => T.SITES.find((s) => s[5] === key) || (T.WORLD[key] ? [...T.WORLD[key], key] : null);
  T.realCard = (keys, title) => {
    const card = H.h('div', { class: 'card' });
    const ok = keys.filter((k) => T.realModel(k, 8));
    card.append(H.h('h3', {}, title));
    if (!ok.length) return document.createDocumentFragment(); // sin datos de relieve, no se muestra
    const S = { k: ok[0], ve: 1.5 };
    const cv = H.h('canvas', { role: 'img', 'aria-label': 'Bloque diagrama del relieve real' });
    const info = H.h('p', { class: 'small', 'aria-live': 'polite' });
    let R = null;
    const set = () => { R = T.realModel(S.k, 100); const s = T.siteInfo(S.k); info.innerHTML = `<b>${s[0]}.</b> ${s[4]} Bloque de ${H.f(R.d.km)} × ${H.f(R.d.km)} km visto desde el sur, con el lugar en el centro; cotas medias de celdas de ${H.f(R.d.km * 10)} m, de ${H.f(R.lo)} a ${H.f(R.hi)} m (las cimas quedan algo más bajas que su cota real).`; cv.setAttribute('aria-label', `Bloque diagrama del relieve real: ${s[0]}, de ${H.f(R.lo)} a ${H.f(R.hi)} m de altitud`); blk.redraw(); };
    const seg = H.seg(ok.map((k) => [k, T.siteInfo(k)[0].replace(/ \(.*\)$/, '')]), S.k, (v) => { S.k = v; set(); });
    const sl = H.slider('Exageración vertical', 1, 4, 0.1, S.ve, (v) => '× ' + H.f(v, 1), (v) => { S.ve = v; blk.redraw(); });
    const blk = T.block(cv, () => R && { M: R.M, F: R.F, ve: S.ve, zBot: R.lo - (R.hi - R.lo) * 0.25 - 20, faces: false, color: (k, z) => T.elevMar(z, R.lo, R.hi) }, (ctx, P, w, h) => {
      ctx.save(); ctx.fillStyle = '#1c2836'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'left'; ctx.fillText('N ↑ hacia el fondo · Copernicus DEM GLO-30', 8, 14); ctx.restore();
    }, 0.66);
    card.append(H.h('p', { class: 'sub' }, 'Modelo digital de elevaciones Copernicus DEM GLO-30 (resolución original de 30 m). Elige un lugar y cambia la exageración vertical.'), seg, sl,
      H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv), info,
      H.h('p', { class: 'hint' }, 'Copernicus DEM GLO-30 © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, facilitado en el marco del programa Copernicus.'));
    set(); return card;
  };
  T.T7B = '../tema7b/index.html'; T.T7A = '../tema7a/index.html';
  T.link7 = (hash, txt, which = 'b') => `<a href="${which === 'a' ? T.T7A : T.T7B}#${hash}">${txt}</a>`;
  return T;
})();
