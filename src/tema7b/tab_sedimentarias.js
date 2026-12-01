/* ===================== ROCAS SEDIMENTARIAS ===================== */
H.tab({
  id: 'sedimentarias', nav: 'Sedimentarias', title: 'Las rocas sedimentarias',
  init(el) {
    el.append(H.intro('Las rocas · 2.3', 'Rocas sedimentarias: granos, precipitados, restos de seres vivos y estratos',
      'Se forman en la superficie con los restos de otras rocas, con lo que precipita del agua o con restos de organismos, y se depositan en capas: los estratos. Pasa por el tamiz los granos de una roca detrítica, construye una serie estratigráfica con sus discordancias y sigue cómo madura el carbón.',
      'Manual: apartado 2.3<br>Fig. 7.6<br>Ilustraciones propias'));
    el.append(H.fix('las rocas sedimentarias', [
      'Las tallas de grano del manual no coinciden entre sí (primero 50 µm y luego 1/16 mm). En la escala de Wentworth, la <b>arena</b> va de 2 a 1/16 mm (62,5 µm); el <b>limo</b>, de 1/16 a 1/256 mm (3,9 µm); la <b>arcilla</b> está por debajo de 1/256 mm, no de 1/64.',
      'Las rocas de limo no son «limonitas» (la limonita es un óxido de hierro), sino <b>limolitas</b>. Y un guijarro es un canto rodado, no anguloso: las gravas angulosas sin cementar son derrubios o cantos angulosos.',
      'Las rocas silíceas de origen orgánico no están hechas de «silicatos de aluminio» como la arcilla, sino de <b>sílice</b> (ópalo) de diatomeas y radiolarios: diatomita, radiolarita, parte del sílex. La arcilla es una roca detrítica.',
      'El tipo de carbón no depende de su edad («hulla y antracita, del Primario»), sino de lo que se haya <b>enterrado y calentado</b>: hay antracitas del Cretácico (Perú) y lignitos del Carbonífero (Moscú).',
    ]));

    /* ---------- tamiz de Wentworth ---------- */
    const S = { ld: Math.log10(0.4), rnd: true };
    const CL = [[1 / 256, 'Arcilla', 'pelita', 'arcilla', 'lutita (arcillita)', 'Aguas muy tranquilas: lagos, llanuras de inundación, fondos marinos profundos. Las partículas pueden tardar días en posarse.', 'invisible incluso con lupa'],
      [1 / 16, 'Limo', 'pelita', 'limo', 'limolita', 'Aguas tranquilas y viento: llanuras de inundación, lagos, el loess que deja el viento junto a los antiguos glaciares.', 'se nota áspero al tacto (entre los dientes, si se muerde), pero no se distinguen los granos'],
      [2, 'Arena', 'arenita', 'arena', 'arenisca', 'Energía media: ríos, playas, dunas, deltas.', 'granos visibles a simple vista'],
      [64, 'Grava', 'rudita', null, null, 'Energía alta: torrentes, ríos de montaña, abanicos aluviales, playas de cantos, depósitos glaciares.', 'cantos que se ven y se cogen con la mano'],
      [256, 'Bolos', 'rudita', null, null, 'Energía muy alta: avenidas torrenciales, desprendimientos, glaciares.', 'del tamaño de un balón'],
      [1e9, 'Bloques', 'rudita', null, null, 'Glaciares, desprendimientos y grandes avenidas.', 'más de 25 cm']];
    const SUB = [[1 / 8, 'muy fina'], [1 / 4, 'fina'], [1 / 2, 'media'], [1, 'gruesa'], [2, 'muy gruesa']];
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas');
    const fmtD = (d) => (d < 0.0625 ? H.f(d * 1000, d < 0.01 ? 1 : 0) + ' µm' : d < 10 ? H.f(d, d < 0.1 ? 3 : d < 1 ? 2 : 1) + ' mm' : d < 1000 ? H.f(d / 10, 1) + ' cm' : H.f(d / 1000, 1) + ' m');
    const sl = H.slider('Tamaño de grano', -3.3, 2.9, 0.01, S.ld, (v) => fmtD(10 ** v), (v) => { S.ld = v; upd(); });
    const rseg = H.seg([[true, 'Cantos redondeados'], [false, 'Cantos angulosos']], true, (v) => { S.rnd = v; upd(); });
    const ro = H.h('div', { class: 'readouts' }); const r1 = H.ro('Clase (Wentworth)', 'hl'), r2 = H.ro('Grupo'), r3 = H.ro('Sedimento suelto'), r4 = H.ro('Roca consolidada'), r5 = H.ro('Dónde se deposita', 'wide'), r6 = H.ro('Cómo se reconoce', 'wide');
    ro.append(r1, r2, r3, r4, r5, r6);
    card.append(H.h('h3', {}, 'El tamiz: rocas detríticas'), H.h('p', { class: 'sub' }, 'El nombre de una roca detrítica depende del tamaño de sus granos, y ese tamaño indica la energía del agua, el viento o el hielo que los transportó. Cuando los granos se compactan y cementan (diagénesis), el sedimento suelto se convierte en roca.'),
      sl, rseg, H.h('div', { class: 'grid2', style: { marginTop: '10px' } }, H.h('div', { class: 'viz framed' }, cv), ro));
    el.append(card);
    const view = H.autoCanvas(cv, (w) => Math.min(300, w * 0.66), (ctx, w, h) => {
      const d = 10 ** S.ld, field = d * 14; // anchura del campo: ~14 granos
      const r = T7R.rng(5); ctx.fillStyle = d < 1 / 256 ? '#a7a296' : d < 1 / 16 ? '#c2b79c' : '#efe4c8'; ctx.fillRect(0, 0, w, h);
      const pxPerMm = w / field; const N = Math.round(w * h / (d * pxPerMm) ** 2 * 1.2);
      const cols = ['#d8cfb8', '#c9b996', '#e6dcc4', '#a89a80', '#b88f6a', '#8d8578', '#e2d2b0'];
      for (let i = 0; i < Math.min(N, 4000); i++) {
        const s = d * pxPerMm * Math.exp((r() - 0.5) * 0.6) / 2, x = r() * w, y = r() * h; ctx.fillStyle = cols[Math.floor(r() * cols.length)];
        ctx.beginPath();
        if (S.rnd || d < 2) ctx.ellipse(x, y, s, s * (0.7 + r() * 0.3), r() * 3, 0, 7);
        else { const n = 4 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n + r() * 0.8; ctx.lineTo(x + Math.cos(a) * s * (0.6 + r() * 0.6), y + Math.sin(a) * s * (0.6 + r() * 0.6)); } ctx.closePath(); }
        ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,.35)'; ctx.lineWidth = 0.7; ctx.stroke();
      }
      // barra de escala
      const nice = [1e-3, 2e-3, 5e-3, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find((v) => v * pxPerMm > w * 0.18) || 1000;
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(8, h - 30, nice * pxPerMm + 16, 24); ctx.fillStyle = '#1c2836'; ctx.fillRect(16, h - 14, nice * pxPerMm, 4);
      ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(fmtD(nice), 16, h - 18);
    });
    const upd = () => {
      const d = 10 ** S.ld; const c = CL.find((x) => d < x[0]);
      let sub = ''; if (c[1] === 'Arena') sub = ' ' + SUB.find((x) => d < x[0])[1]; if (c[1] === 'Grava') sub = d < 4 ? ' (gránulos)' : ' (cantos)';
      r1.v.innerHTML = `${c[1]}${sub} <small>· ${fmtD(d)}</small>`; r2.v.textContent = c[2] === 'pelita' ? 'Pelitas' : c[2] === 'arenita' ? 'Arenitas' : 'Ruditas';
      r3.v.textContent = c[3] || (S.rnd ? 'grava, cantos rodados' : 'derrubios, cantos angulosos');
      r4.v.textContent = c[4] || (S.rnd ? 'conglomerado (pudinga)' : 'brecha');
      r5.v.innerHTML = `<small>${c[5]}</small>`; r6.v.innerHTML = `<small>${c[6]}</small>`;
      view.redraw();
    };
    upd();

    /* ---------- series y discordancias ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvS = H.h('canvas');
    const SC = {
      con: ['Serie concordante', [['Se deposita el estrato 1, horizontal (principio de la horizontalidad original).', { n: 1 }], ['Encima, el 2: es más joven que el 1 (principio de superposición).', { n: 2 }], ['Y encima, el 3. La sedimentación no se ha interrumpido: los estratos son paralelos.', { n: 3 }]]],
      ero: ['Discordancia erosiva', [['Se depositan los estratos 1 y 2.', { n: 2 }], ['La zona emerge y la erosión desgasta parte del estrato 2.', { n: 2, e: 1 }], ['Vuelve a hundirse bajo el mar y se depositan 3 y 4, paralelos a los anteriores. La superficie irregular entre 2 y 3 es una discordancia erosiva: falta el registro de todo ese tiempo (laguna estratigráfica).', { n: 4, e: 1 }]]],
      ang: ['Discordancia angular', [['Se depositan los estratos 1, 2 y 3.', { n: 3 }], ['Un empuje tectónico los inclina (o los pliega).', { n: 3, t: 1 }], ['La zona emerge y la erosión los arrasa.', { n: 3, t: 1, e: 1 }], ['Vuelve a hundirse y se depositan 4 y 5 horizontales sobre los inclinados: discordancia angular. Entre 3 y 4 hay una laguna larga: el plegamiento y la erosión.', { n: 5, t: 1, e: 1 }]]],
    };
    let sk = 'ang', step = 0;
    const sseg = H.seg(Object.entries(SC).map(([k, v]) => [k, v[0]]), sk, (v) => { sk = v; step = 0; drawS(); });
    const prev = H.h('button', { class: 'btn ghost sm', type: 'button' }, '← Paso anterior'), next = H.h('button', { class: 'btn sm', type: 'button' }, 'Siguiente paso →');
    prev.onclick = () => { step = Math.max(0, step - 1); drawS(); }; next.onclick = () => { step = Math.min(SC[sk][1].length - 1, step + 1); drawS(); };
    const cap = H.h('div', { class: 'info' });
    c2.append(H.h('h3', {}, 'Series estratigráficas y discordancias'), H.h('p', { class: 'sub' }, 'Fig. 7.6, paso a paso. Los estratos se leen de abajo (más antiguos) arriba (más modernos); una discordancia es un hueco en ese registro.'),
      sseg, H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cvS), H.h('div', { class: 'row', style: { justifyContent: 'space-between', margin: '8px 0' } }, prev, next), cap);
    el.append(c2);
    const KINDS = ['arenisca', 'caliza', 'lutita', 'conglomerado', 'marga'];
    const strat = H.autoCanvas(cvS, (w) => Math.min(260, w * 0.42), (ctx, w, h) => {
      const st = SC[sk][1][step][1]; ctx.fillStyle = '#eaf2f7'; ctx.fillRect(0, 0, w, h);
      const base = h - 6, th = (h - 30) / 5.2, ang = st.t ? -0.42 : 0, cx = w / 2;
      const nOld = sk === 'ang' ? 3 : 2, eY = base - th * (sk === 'ang' ? 1.9 : 1.6);
      const ys = (i) => base - th * i;
      const eSurf = (x) => eY + (sk === 'ero' ? Math.sin(x / 23) * 6 + Math.sin(x / 9) * 2.5 : 0);
      /* estratos jóvenes: el primero rellena hasta abajo (se apoya sobre la superficie erosionada o sobre los estratos inclinados) */
      for (let i = nOld; i < st.n; i++) {
        const y1 = eY - th * (i - nOld + 1) - (sk === 'ero' ? 8 : 0);
        ctx.fillStyle = T7R.pattern(ctx, KINDS[i]); ctx.fillRect(0, y1, w, i === nOld ? h - y1 : th); ctx.strokeStyle = 'rgba(40,40,40,.5)'; ctx.strokeRect(0, y1, w, i === nOld ? h - y1 : th);
        ctx.fillStyle = '#1c2836'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), cx + w * 0.3, y1 + th / 2 + 5);
      }
      /* estratos antiguos (inclinados y recortados por la erosión) */
      ctx.save();
      if (st.e) { ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 6) ctx.lineTo(x, eSurf(x)); ctx.lineTo(w, h); ctx.closePath(); ctx.clip(); }
      for (let i = ang ? -6 : 0; i < Math.min(st.n, nOld); i++) {
        ctx.save(); ctx.translate(cx, base); ctx.rotate(ang); ctx.translate(-cx, -base);
        ctx.fillStyle = T7R.pattern(ctx, i < 0 ? ['lutita', 'arenisca', 'marga'][(i + 6) % 3] : KINDS[i]); ctx.fillRect(-w, ys(i + 1), 3 * w, th); ctx.strokeStyle = 'rgba(40,40,40,.5)'; ctx.strokeRect(-w, ys(i + 1), 3 * w, th);
        if (i >= 0) { const vv = ys(i + 1) + th / 2; const uu = ang ? H.clamp(cx + (-0.9 * th + (base - vv) * Math.cos(ang)) / Math.sin(ang), 20, w - 20) : cx - w * 0.15; ctx.fillStyle = '#1c2836'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), uu, vv + 5); }
        ctx.restore();
      }
      ctx.restore();
      if (st.e) { ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = 0; x <= w; x += 6) { x ? ctx.lineTo(x, eSurf(x)) : ctx.moveTo(x, eSurf(x)); } ctx.stroke(); }
      if (st.e && st.n > nOld) { ctx.fillStyle = '#b4531d'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(sk === 'ang' ? 'discordancia angular' : 'discordancia erosiva', 8, eY - 6); }
    });
    const drawS = () => { strat.redraw(); cap.innerHTML = `<b>Paso ${step + 1} de ${SC[sk][1].length}.</b> ${SC[sk][1][step][0]}`; prev.disabled = step === 0; next.disabled = step === SC[sk][1].length - 1; };
    drawS();

    /* ---------- químicas y orgánicas ---------- */
    const c3 = H.h('div', { class: 'card' });
    c3.append(H.h('h3', {}, 'Rocas de origen químico y orgánico'), H.html(`<div style="overflow-x:auto"><table class="t"><thead><tr><th>Familia</th><th>Rocas</th><th>Cómo se forman</th><th>Cómo se reconocen</th></tr></thead><tbody>
      <tr><td><b>Carbonatadas</b></td><td>Caliza, dolomía, travertino; marga (caliza con arcilla)</td><td>Precipitado de carbonato cálcico, casi siempre por organismos (conchas, corales, algas); la dolomía, por transformación de la caliza</td><td>La caliza hace efervescencia con ácido clorhídrico diluido en frío; la dolomía, solo en polvo o en caliente</td></tr>
      <tr><td><b>Evaporitas</b></td><td>Yeso, anhidrita, halita (sal gema), sales potásicas</td><td>Precipitan al evaporarse el agua de mares y lagos cerrados</td><td>El yeso se raya con la uña; la halita es soluble y salada</td></tr>
      <tr><td><b>Silíceas</b></td><td>Sílex, diatomita, radiolarita</td><td>Esqueletos de sílice (ópalo) de diatomeas y radiolarios, o sílice precipitada</td><td>Muy duras (rayan el vidrio); el sílex se rompe en lascas cortantes</td></tr>
      <tr><td><b>Carbonosas</b></td><td>Turba, lignito, hulla, antracita; petróleo y gas</td><td>Restos vegetales (o plancton, en el petróleo) enterrados sin oxígeno y «madurados» por la temperatura</td><td>Negras, ligeras; arden</td></tr>
      </tbody></table></div>`));
    el.append(c3);
    const cvC = H.h('canvas'); let bur = 40;
    const RANK = [[0, 30, 'Turba', '50-60 %', 'Restos vegetales apenas transformados, en turberas actuales y del Cuaternario.'], [30, 100, 'Lignito', '60-75 %', 'Pardo, aún con restos de madera. En España: As Pontes (Galicia, Oligoceno-Mioceno) o Teruel (Cretácico).'],
      [100, 170, 'Hulla', '75-90 %', 'Negra y brillante, el carbón de las cuencas de Asturias y León (Carbonífero).'], [170, 300, 'Antracita', 'más del 90 %', 'La de mayor rango: dura, brillante, arde sin humo. Hay antracitas carboníferas (León) y cretácicas (Perú).']];
    const bsl = H.slider('Temperatura máxima alcanzada al enterrarse', 10, 280, 1, bur, (v) => v + ' °C · unos ' + H.f(Math.max(0, (v - 15) / 30), 1) + ' km de profundidad', (v) => { bur = v; coal.redraw(); bro(); });
    const cro = H.h('div', { class: 'readouts' }); const k1 = H.ro('Rango del carbón', 'hl'), k2 = H.ro('Carbono'), k3 = H.ro('Ejemplo', 'wide'); cro.append(k1, k2, k3);
    c3.append(H.h('h4', { style: { marginTop: '14px' } }, 'El carbón madura con el calor, no con la edad'), bsl, H.h('div', { class: 'viz framed' }, cvC), cro,
      H.h('p', { class: 'small' }, 'Valores orientativos (con un gradiente de unos 30 °C/km). Cuenta también el tiempo: un carbón muy antiguo madura con algo menos de temperatura.'));
    const coal = H.autoCanvas(cvC, () => 70, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const X = (t) => 10 + (t - 10) / 270 * (w - 20);
      const colsC = ['#7a5a35', '#5a4127', '#2a2522', '#121214'];
      RANK.forEach(([a, b, n], i) => { ctx.fillStyle = colsC[i]; ctx.fillRect(X(Math.max(10, a)), 14, X(Math.min(280, b)) - X(Math.max(10, a)), 30); ctx.fillStyle = '#fff'; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(n, (X(Math.max(10, a)) + X(Math.min(280, b))) / 2, 33); });
      ctx.fillStyle = '#b4531d'; ctx.beginPath(); ctx.moveTo(X(bur), 10); ctx.lineTo(X(bur) - 6, 2); ctx.lineTo(X(bur) + 6, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; for (const t of [30, 100, 170, 250]) ctx.fillText(t + ' °C', X(t), 60);
    });
    const bro = () => { const r = RANK.find((x) => bur < x[1]) || RANK[3]; k1.v.textContent = r[2]; k2.v.textContent = r[3]; k3.v.innerHTML = `<small>${r[4]}</small>`; };
    bro();

    el.append(H.selfCheck([
      { q: '¿Qué roca se forma al cementarse una arena?', opts: ['Arenisca', 'Arcilla', 'Lutita', 'Pudinga'], a: 0, ex: ' Arena (2-1/16 mm) cementada: arenisca. La pudinga es un conglomerado de cantos redondeados.' },
      { q: 'Un conglomerado con cantos angulosos se llama…', opts: ['Brecha', 'Pudinga', 'Arenisca', 'Margas'], a: 0, ex: ' Los cantos angulosos apenas han viajado; los redondeados (pudinga) han rodado mucho.' },
      { q: '¿Qué indica una capa de arcilla en una serie sedimentaria?', opts: ['Que se depositó en aguas muy tranquilas', 'Que la arrastró un torrente de montaña', 'Que se formó al enfriarse un magma', 'Que la depositó un glaciar en movimiento'], a: 0, ex: ' Las partículas de arcilla solo se posan donde el agua casi no se mueve: lagos, llanuras de inundación, fondos marinos profundos.' },
      { q: '¿Qué es una discordancia angular?', opts: ['Estratos horizontales sobre otros inclinados y erosionados', 'Dos estratos paralelos depositados a la vez', 'Un estrato que cambia de espesor de lado a lado', 'Una falla que pone en contacto dos estratos distintos'], a: 0, ex: ' Entre unos y otros hubo plegamiento, emersión y erosión: una laguna larga en el registro.' },
      { q: '¿De qué depende que un carbón sea lignito o antracita?', opts: ['De la temperatura que alcanzó al enterrarse', 'De la era geológica en la que se formó', 'Del tipo de árboles de los que procede', 'De la cantidad de agua de la turbera'], a: 0, ex: ' Cuanto más se entierra y se calienta, más carbono concentra. Por eso hay antracitas cretácicas y lignitos carboníferos.' },
    ]));
  },
});
