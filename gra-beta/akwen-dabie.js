/* ==========================================================================
   REGATTA by Stawicki — akwen „DĄBIE” (Małe + Duże Dąbie, Szczecin)
   Linia brzegowa, wyspy i kanały: © OpenStreetMap contributors (ODbL),
   pobrane z overpass-api.de, skala 1:3. Dane: akwen-dabie-data.js.

   Jak to działa
   • Akwen leży w tym samym świecie co Świnoujście, ale przesunięty o (OX, OZ)
     (≈12 km na północ), więc żadna reguła lądu/fal/statków Świnoujścia go nie
     dotyka. Po przełączeniu chowamy scenerię Świnoujścia i przenosimy jacht.
   • Ląd: maska bitowa (2 m/px) → window.__rgLand (woła ją bl w grze).
   • Minimapa: window.__rgMini (hak w ME) rysuje własny brzeg.
   • Fale: window.__rgWaveK — jezioro, krótszy rozbieg fali.
   • Ruch na wodzie: window.__rgWp — punkty trasy jachtów-statystów.
   • Pomosty, nabrzeża, mariny i drogi: akwen-dabie-piers.js (__RG_DABIE_EXTRA, OSM).
     Pomosty są w masce lądu, więc jacht się o nie zatrzymuje.
   ========================================================================== */
(function () {
  'use strict';
  const LSK = 'regattaPlus.akwen';
  const RES = 2;                 // m/px maski lądu
  const H = 1.6;                 // wysokość lądu nad wodą
  let RP, R, T, D, X0, Z0, X1, Z1, MW, MH, mask = null, mini = null;
  let grp = null, hidden = [], swiLand = null, cur = 'swi', ui = null, places = [], seen = new Set();
  let piers = [], roads = [];

  /* ---------- dane ---------- */
  function decodeRing(a) {        // delta-kodowane decymetry → [[x,z],…] w układzie gry
    const out = []; let x = 0, z = 0;
    for (let i = 0; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; out.push([x / 10 + D.ox, z / 10 + D.oz]); }
    return out;
  }
  function prepData() {
    D = window.__RG_DABIE;
    D.polys = D.land.map((p) => p.map(decodeRing));
    X0 = D.bb[0] + D.ox; Z0 = D.bb[1] + D.oz; X1 = D.bb[2] + D.ox; Z1 = D.bb[3] + D.oz;
    MW = Math.ceil((X1 - X0) / RES); MH = Math.ceil((Z1 - Z0) / RES);
    places = (D.names || []).map(([n, x, z, r]) => ({ n, x: x + D.ox, z: z + D.oz, r }));
    const X = window.__RG_DABIE_EXTRA;
    if (X) {
      const w = (a) => a.map(([x, z]) => [x + D.ox, z + D.oz]);
      piers = (X.piers || []).filter((p) => p.pts && p.pts.length >= 2).map((p) => {
        const pts = w(p.pts), a = pts[0], b = pts[pts.length - 1];
        const closed = pts.length >= 4 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5;
        return { n: p.n, pts, f: !!p.f, m: !!p.m, closed, wd: p.f ? 2.2 : 3 };
      });
      roads = (X.roads || []).map((r) => ({ pts: w(r.pts), t: r.t }));
      for (const m of X.marinas || []) if (m.n) places.push({ n: '⚓ ' + m.n, x: m.x + D.ox, z: m.z + D.oz, r: 90 });
    }
  }
  function tracePiers(ctx, sx, sy, k, fillAreas) {   // pomosty: linie (stroke) i obszary (fill)
    for (const p of piers) {
      ctx.beginPath();
      p.pts.forEach(([x, z], i) => { const px = (x - X0) * k + sx, py = (Z1 - z) * k + sy; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      if (p.closed) { ctx.closePath(); if (fillAreas) ctx.fill(); }
      ctx.lineWidth = Math.max(1, p.wd * k); ctx.stroke();
    }
  }

  /* ---------- maska lądu + kolorowa mapa do minimapy ---------- */
  function tracePolys(ctx, sx, sy, k) {
    ctx.beginPath();
    for (const p of D.polys) for (const ring of p) {
      ring.forEach(([x, z], i) => { const px = (x - X0) * k + sx, py = (Z1 - z) * k + sy; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.closePath();
    }
  }
  function buildMask() {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; tracePolys(x, 0, 0, 1 / RES); x.fill('evenodd');
    x.strokeStyle = '#fff'; x.lineCap = 'round'; tracePiers(x, 0, 0, 1 / RES, true);
    const d = x.getImageData(0, 0, MW, MH).data;
    mask = new Uint8Array(MW * MH);
    for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    // minimapa: woda + ląd + pas trzcin przy brzegu
    x.clearRect(0, 0, MW, MH);
    x.fillStyle = '#0d4b70'; x.fillRect(0, 0, MW, MH);
    tracePolys(x, 0, 0, 1 / RES);
    x.fillStyle = '#56713f'; x.fill('evenodd');
    x.save(); x.clip('evenodd'); x.strokeStyle = '#9aa067'; x.lineWidth = 9 / RES; x.stroke(); x.restore();
    x.fillStyle = x.strokeStyle = '#c9a26a'; tracePiers(x, 0, 0, 1 / RES, true);
    mini = c;
  }
  function isLand(x, z) {
    const px = ((x - X0) / RES) | 0, py = ((Z1 - z) / RES) | 0;
    if (x < X0 || z > Z1 || px >= MW || py >= MH || py < 0 || px < 0) return true;
    return mask[py * MW + px] === 1;
  }
  function clearance(x, z, max) {     // odległość do lądu (zgrubnie, 16 kierunków)
    for (let r = 4; r <= max; r += 4) for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2; if (isLand(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r;
    }
    return max;
  }
  function randomWater(cx, cz, rad, minClear) {
    for (let k = 0; k < 60; k++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * rad, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (!isLand(x, z) && clearance(x, z, minClear) >= minClear) return [x, z];
    }
    return null;
  }

  /* ---------- świat 3D ---------- */
  function noiseTex() {          // tekstura lądu: łąki, pola, zagajniki, pas trzcin przy brzegu
    const k = 2048 / Math.max(X1 - X0, Z1 - Z0), w = Math.ceil((X1 - X0) * k), h = Math.ceil((Z1 - Z0) * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#4f6b37'; x.fillRect(0, 0, w, h);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cols = ['#5d7a3c', '#6f8a45', '#3f5a2e', '#7f8f4a', '#8a8a52', '#465f33', '#5a7340'];
    for (let i = 0; i < 2600; i++) {
      x.fillStyle = cols[i % cols.length]; x.globalAlpha = 0.25 + rnd() * 0.45;
      x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 30, 3 + rnd() * 22, rnd() * 3.14, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;
    tracePolys(x, 0, 0, k);
    x.save(); x.clip('evenodd');
    x.strokeStyle = '#8f9156'; x.lineWidth = 16 * k; x.stroke();
    x.strokeStyle = '#a5a066'; x.lineWidth = 7 * k; x.stroke();
    // drogi z OSM (tylko na lądzie)
    x.lineCap = 'round'; x.lineJoin = 'round';
    const RW = { motorway: 14, trunk: 12, primary: 10, secondary: 8, tertiary: 7, residential: 5, unclassified: 5, service: 3.5, track: 3, path: 1.6, footway: 1.6, cycleway: 2 };
    for (const r of roads) {
      const wd = RW[r.t] || 3;
      x.strokeStyle = wd >= 5 ? '#8d8a80' : '#a89c7c'; x.lineWidth = Math.max(0.8, wd * k);
      x.beginPath(); r.pts.forEach(([px, pz], i) => { const u = (px - X0) * k, v = (Z1 - pz) * k; i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke();
    }
    x.restore();
    const t = new T.mi(c); t.colorSpace = 'srgb'; t.anisotropy = 4;
    return t;
  }
  function landMesh() {
    const pos = [], uv = [], idx = [], W = X1 - X0, Hh = Z1 - Z0;
    for (const p of D.polys) {
      const contour = p[0].map(([x, z]) => new T.j(x, z)), holes = p.slice(1).map((r) => r.map(([x, z]) => new T.j(x, z)));
      const tri = T.ar.triangulateShape(contour, holes), base = pos.length / 3;
      for (const v of contour.concat(...holes)) { pos.push(v.x, H, v.y); uv.push((v.x - X0) / W, (v.y - Z0) / Hh); }
      for (const t of tri) idx.push(base + t[0], base + t[2], base + t[1]);
    }
    const g = new T.ct();
    g.setAttribute('position', new T.$e(pos, 3)); g.setAttribute('uv', new T.$e(uv, 2));
    const n = new Float32Array(pos.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
    g.setAttribute('normal', new T.Nt(n, 3)); g.setIndex(idx);
    const m = new T.C(g, new T.Dt({ map: noiseTex(), roughness: 0.95, side: 2 }));
    m.receiveShadow = true; m.name = 'dabieLand';
    return m;
  }
  function shoreRings() {         // brzeg: odcinki wewnątrz obszaru + normalna w stronę wody (na wierzchołkach)
    const inside = ([x, z]) => x >= X0 - 1 && x <= X1 + 1 && z >= Z0 - 1 && z <= Z1 + 1, out = [];
    for (const p of D.polys) for (const ring of p) {
      const n = ring.length; if (n < 3) continue;
      // orientacja: po której stronie jest woda (głosowanie próbkami maski)
      let vote = 0;
      for (let i = 0; i < n; i += Math.max(1, (n / 24) | 0)) {
        const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % n], L = Math.hypot(bx - ax, bz - az) || 1;
        const mx = (ax + bx) / 2 + (bz - az) / L * 3, mz = (az + bz) / 2 - (bx - ax) / L * 3;
        vote += isLand(mx, mz) ? -1 : 1;
      }
      const sg = vote >= 0 ? 1 : -1;      // normalna wody = sg·(dz, -dx)
      const segN = ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % n], L = Math.hypot(bx - ax, bz - az) || 1; return [sg * (bz - az) / L, -sg * (bx - ax) / L, L]; });
      const vN = ring.map((_, i) => { const a = segN[(i - 1 + n) % n], b = segN[i]; let x = a[0] + b[0], z = a[1] + b[1]; const l = Math.hypot(x, z) || 1; return [x / l, z / l]; });
      const segs = [];
      for (let i = 0; i < n; i++) if (inside(ring[i]) && inside(ring[(i + 1) % n])) segs.push(i);
      if (segs.length) out.push({ ring, segN, vN, segs });
    }
    return out;
  }
  function banks(rings) {         // skośna skarpa: od linii brzegu (H) do dna 3 m w stronę wody
    const pos = [], col = [], top = new T.Te(0x7a7350), bot = new T.Te(0x3a3426), O = 3;
    for (const { ring, vN, segs } of rings) for (const i of segs) {
      const k = (i + 1) % ring.length, [ax, az] = ring[i], [bx, bz] = ring[k];
      const ux = ax + vN[i][0] * O, uz = az + vN[i][1] * O, wx = bx + vN[k][0] * O, wz = bz + vN[k][1] * O;
      pos.push(ax, H, az, bx, H, bz, wx, -1.8, wz, ax, H, az, wx, -1.8, wz, ux, -1.8, uz);
      for (const c of [top, top, bot, top, bot, bot]) col.push(c.r, c.g, c.b);
    }
    const g = new T.ct(); g.setAttribute('position', new T.$e(pos, 3)); g.setAttribute('color', new T.$e(col, 3)); g.computeVertexNormals();
    const m = new T.C(g, new T.Dt({ vertexColors: true, roughness: 1, side: 2 })); m.receiveShadow = true;
    return m;
  }
  function reedTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const x = c.getContext('2d');
    let s = 19; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cols = ['#a39a5e', '#8f914f', '#b5a86d', '#7c8646', '#c2b27a', '#6f7a3f'];
    for (let i = 0; i < 420; i++) {
      const bx = rnd() * 512, top = 6 + rnd() * 50, lean = (rnd() - 0.5) * 18;
      x.strokeStyle = cols[i % cols.length]; x.lineWidth = 1 + rnd() * 1.6;
      x.beginPath(); x.moveTo(bx, 128); x.quadraticCurveTo(bx + lean * 0.3, 70, bx + lean, top); x.stroke();
      if (rnd() < 0.45) { x.fillStyle = rnd() < 0.5 ? '#6e5a3c' : '#8a7550'; x.beginPath(); x.ellipse(bx + lean, top + 5, 2.2, 7, lean * 0.03, 0, Math.PI * 2); x.fill(); }
    }
    const t = new T.mi(c); t.wrapS = 1000; t.colorSpace = 'srgb'; t.anisotropy = 4;
    return t;
  }
  function reeds(rings) {         // pas szuwarów: pionowe wstęgi wzdłuż brzegu (2 rzędy), miejscami przerwy
    const q = RP.Q(), pos = [], uv = [], col = [], rows = q >= 0.6 ? [[-1.5, 2.4], [1.2, 2.9]] : [[0, 2.7]];
    let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, c = new T.Te();
    for (const { ring, vN, segs } of rings) {
      let on = rnd() < 0.75, run = 0;
      for (const i of segs) {
        const k = (i + 1) % ring.length, [ax, az] = ring[i], [bx, bz] = ring[k], L = Math.hypot(bx - ax, bz - az);
        run += L; if (run > 40 + rnd() * 160) { run = 0; on = rnd() < 0.72; }
        if (!on || L < 0.2) continue;
        for (const [off, h0] of rows) {
          const h = h0 * (0.8 + rnd() * 0.4);
          const p0x = ax - vN[i][0] * off, p0z = az - vN[i][1] * off, p1x = bx - vN[k][0] * off, p1z = bz - vN[k][1] * off;
          const y0 = (off < 0 ? -0.6 : H - 0.3);
          const u0 = rnd(), u1 = u0 + L / 7;
          pos.push(p0x, y0, p0z, p1x, y0, p1z, p1x, y0 + h + (off < 0 ? 1.2 : 0), p1z, p0x, y0, p0z, p1x, y0 + h + (off < 0 ? 1.2 : 0), p1z, p0x, y0 + h + (off < 0 ? 1.2 : 0), p0z);
          uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
          c.setHSL(0.15 + rnd() * 0.06, 0.25 + rnd() * 0.2, 0.75 + rnd() * 0.25);
          for (let v = 0; v < 6; v++) col.push(c.r, c.g, c.b);
        }
      }
    }
    const g = new T.ct();
    g.setAttribute('position', new T.$e(pos, 3)); g.setAttribute('uv', new T.$e(uv, 2)); g.setAttribute('color', new T.$e(col, 3));
    const n = new Float32Array(pos.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new T.Nt(n, 3));
    const m = new T.C(g, new T.Dt({ map: reedTex(), vertexColors: true, alphaTest: 0.45, side: 2, roughness: 0.9 }));
    m.name = 'dabieReeds';
    return m;
  }
  function vegetation(rings) {
    const q = RP.Q(), parts = [];
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
    // drzewa: olsy i wierzby przy wodzie, sosny dalej
    const N = Math.round(3000 * q);
    for (let k = 0, made = 0; k < N * 6 && made < N; k++) {
      const x = rr(X0, X1), z = rr(Z0, Z1);
      if (!isLand(x, z)) continue;
      const nearWater = !isLand(x + 40, z) || !isLand(x - 40, z) || !isLand(x, z + 40) || !isLand(x, z - 40);
      if (!isLand(x + 12, z) || !isLand(x - 12, z) || !isLand(x, z + 12) || !isLand(x, z - 12)) continue;
      if (!nearWater && rnd() < 0.55) continue;
      made++;
      if (nearWater || rnd() < 0.5) {   // liściaste
        const h = rr(7, 14), r = h * rr(0.28, 0.4);
        parts.push({ g: RP.cyl(0.25, 0.4, h * 0.5, x, H + h * 0.25, z, 5), c: 0x5b4632 });
        const sph = new T.vt(r, 6, 4); sph.scale(1, 0.85, 1); sph.translate(x, H + h * 0.62, z);
        parts.push({ g: sph, c: [0x3f6a30, 0x4c7a36, 0x56803a, 0x365f2b][made % 4], jit: 0.16 });
      } else {
        const h = rr(11, 18);
        parts.push({ g: RP.cyl(0.25, 0.35, h * 0.55, x, H + h * 0.27, z, 5), c: 0x6b4a32 });
        parts.push({ g: RP.cone(h * 0.2, h * 0.55, x, H + h * 0.62, z, 6), c: [0x2b4a2a, 0x335733, 0x3c5f35][made % 3], jit: 0.15 });
      }
    }
    const m = RP.meshOf(parts); m.castShadow = false;
    return m;
  }
  function pierMesh() {             // pomosty z OSM: deski + pale; pływające niżej i bez pali
    const parts = [];
    for (const p of piers) {
      const deckY = p.f ? 0.45 : 0.95, th = 0.28, wd = p.wd;
      if (p.closed) {                 // nabrzeże/pomost jako obszar
        const pts = p.pts.slice(0, -1), sh = new T.qt();
        pts.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z)));
        const g = new T.fn(sh, { depth: deckY + 1.6, bevelEnabled: false });
        g.rotateX(Math.PI / 2); g.translate(0, deckY, 0);
        parts.push({ g, c: p.n && /nabrze/i.test(p.n) ? 0x9a978f : 0x8a6a45, jit: 0.05 });
        continue;
      }
      for (let i = 0; i + 1 < p.pts.length; i++) {
        const [ax, az] = p.pts[i], [bx, bz] = p.pts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
        if (L < 0.3) continue;
        const ry = Math.atan2(dx, dz), mx = (ax + bx) / 2, mz = (az + bz) / 2;
        parts.push({ g: RP.box(wd, th, L + wd * 0.5, mx, deckY - th / 2, mz, ry), c: p.f ? 0x9c7a52 : 0x8a6a45, jit: 0.06 });
        if (p.f) { parts.push({ g: RP.box(wd * 0.9, 0.35, L, mx, deckY - th - 0.17, mz, ry), c: 0x5b5d60 }); continue; }
        const n = Math.max(1, Math.round(L / 6));
        for (let k = 0; k <= n; k++) {   // pale co ok. 6 m po obu stronach
          const t = k / n, px = ax + dx * t, pz = az + dz * t, ox = Math.cos(ry) * wd * 0.45, oz = -Math.sin(ry) * wd * 0.45;
          for (const sgn of [-1, 1]) parts.push({ g: RP.cyl(0.13, 0.15, deckY + 2.6, px + ox * sgn, (deckY + 2.6) / 2 - 2.4, pz + oz * sgn, 4), c: 0x4a3a2a });
        }
      }
      // poler na końcu pomostu
      const [ex, ez] = p.pts[p.pts.length - 1];
      parts.push({ g: RP.cyl(0.18, 0.22, 0.45, ex, deckY + 0.22, ez, 6), c: 0x2b2f35 });
    }
    if (!parts.length) return null;
    const m = RP.meshOf(parts); m.name = 'dabiePiers'; m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function horizon() {            // Szczecin na zachodnim horyzoncie: zabudowa + Wały Chrobrego (Zamek, katedra)
    const parts = [];
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
    const cx = D.city ? D.city[0] + D.ox : X0 - 400, cz = D.city ? D.city[1] + D.oz : (Z0 + Z1) / 2;
    for (let i = 0; i < 160; i++) {
      const x = cx + rr(-600, 300), z = cz + rr(-1400, 1400);
      if (!isLand(x, z) || !isLand(x + 25, z) || !isLand(x - 25, z)) continue;
      const h = rnd() < 0.15 ? rr(25, 45) : rr(9, 20), w = rr(14, 30), d = rr(12, 24);
      parts.push({ g: RP.box(w, h, d, x, H + h / 2, z, rr(-0.3, 0.3)), c: [0xd9d2c3, 0xc9b9a2, 0xbfc6cc, 0xe6dfcf][i % 4], jit: 0.08 });
    }
    return parts.length ? RP.meshOf(parts) : null;
  }
  function build() {
    grp = new T.be(); grp.name = 'akwenDabie'; grp.visible = false;
    const rings = shoreRings();
    grp.add(landMesh(), banks(rings));
    try { grp.add(reeds(rings)); } catch (e) { console.warn('[Dąbie szuwary]', e); }
    try { grp.add(vegetation(rings)); } catch (e) { console.warn('[Dąbie roślinność]', e); }
    try { const hz = horizon(); hz && grp.add(hz); } catch (e) { console.warn('[Dąbie horyzont]', e); }
    try { const pm = pierMesh(); pm && grp.add(pm); } catch (e) { console.warn('[Dąbie pomosty]', e); }
    R.wt.add(grp);           // świat gry jest lustrzany w X (wt.scale.x = -1) — ląd musi być w tej samej grupie
  }

  /* ---------- sceneria Świnoujścia do schowania ---------- */
  function swiScenery() {
    const wt = R.wt, near = (o, x, z) => Math.abs(o.position.x - x) < 2 && Math.abs(o.position.z - z) < 2;
    return wt.children.filter((c) => c.name === 'regattaPlusWorld' ||
      (c.type === 'Group' && c.children.length > 40 && near(c, 0, 0)) ||
      (c.type === 'Group' && [[-28, -82], [28, -82], [0, 48], [-18, 100], [34, -82]].some(([x, z]) => near(c, x, z))));
  }

  /* ---------- przełączanie akwenu ---------- */
  const inDabie = (x, z) => x > X0 - 3000 && x < X1 + 3000 && z > Z0 - 3000 && z < Z1 + 3000;
  function teleport(x, z, hdg) {
    const E = R.E; E.x = x; E.z = z; E.heading = hdg; E.v = 0; E.yawRate = 0; E.heel = 0;
  }
  function moveTraffic() {
    const Rs = window.__RG && window.__RG.Rs; if (!Rs) return;
    for (const t of Rs) {
      const p = cur === 'dabie' ? (randomWater(R.E.x, R.E.z, 420, 20) || [R.E.x + 60, R.E.z + 60]) : [-120 + Math.random() * 240, -40 + Math.random() * 180];
      t.x = p[0]; t.z = p[1]; t.v = 0; t.wp = window.__rgWp ? window.__rgWp() : [p[0], p[1] + 50];
      t.y && t.y.group && t.y.group.position.set(t.x, 0, t.z);
    }
  }
  /* ---------- akwen „Szczecin 1:1” = mapa z projektu World (teren 3D, budynki, trzciny, mosty) ---------- */
  let sz = null, szMap = null, szLoading = null;
  const WORLD_LIB = '/World/lib/world-map.js';
  // mapa przesunięta o SZX na wschód: woda bety ma na środku układu wpisane falochrony Świnoujścia (piana) —
  // tu nie mogą nachodzić na Szczecin. Świat gry jest lustrzany w X: x_bety = SZX - x_mapy.
  const SZX = 30000;
  // i o SZZ na południe: plaża/płycizna Świnoujścia jest wpisana w wodę bety wzdłuż linii z = -140 (cały pas w X)
  const SZZ = 30000;
  function szLand(x, z) { return !!szMap && szMap.heightAt(SZX - x, z - SZZ) > -0.6; }
  // minimapa: woda + ląd z mapy (siatka co 6 px)
  function szMini(ctx, r, o, w, h) {
    ctx.fillStyle = '#3d6f8f'; ctx.fillRect(0, 0, w, h);
    if (!szMap) return true;
    const E = R.E, st = 6;
    ctx.fillStyle = '#6f8a4c';
    for (let py = 0; py < h; py += st) for (let px = 0; px < w; px += st) {
      const x = E.x + (px + st / 2 - w / 2) / o, z = E.z + (h / 2 - (py + st / 2)) / o;
      if (szLand(x, z)) ctx.fillRect(px, py, st, st);
    }
    return true;
  }
  function szWater(cx, cz, rad) {
    for (let k = 0; k < 40; k++) { const a = Math.random() * 6.283, r = 60 + Math.random() * rad, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!szLand(x, z)) return [x, z]; }
    return null;
  }
  function loadSz() {
    if (szLoading) return szLoading;
    RP.toast('⏳ Wczytywanie mapy Szczecin 1:1…');
    szLoading = import(WORLD_LIB).then((m) => m.createWorldMap({ aniso: 8 })).then((map) => {
      szMap = map; sz = new T.be(); sz.name = 'akwenSzczecin'; sz.scale.x = -1; sz.position.set(SZX, 0, SZZ); sz.add(map.group); sz.visible = false;
      R.wt.add(sz); return sz;
    });
    return szLoading;
  }
  function leaveSz() { if (sz) sz.visible = false; }
  function setAkwen(name, opts = {}) {
    if (name === cur && !opts.force) { paint(); return; }
    if (name === 'szczecin') {
      loadSz().then(() => {
        if (grp) grp.visible = false;
        if (swiLand === null) swiLand = window.__rgLand || false;
        if (!hidden.length) { hidden = swiScenery(); hidden.forEach((o) => (o.visible = false)); }
        try { R.bi.visible = false; } catch {}
        cur = 'szczecin'; sz.visible = true;
        window.__rgLand = szLand; window.__rgMini = szMini;
        window.__rgWaveK = 0.4;
        window.__rgWp = () => szWater(R.E.x, R.E.z, 400) || [R.E.x, R.E.z];
        window.__rgAkwen = 'szczecin';
        teleport(SZX, SZZ - 140, 0);
        try { localStorage.setItem(LSK, JSON.stringify('szczecin')); } catch {}
        moveTraffic(); paint();
        if (!opts.quiet) RP.toast('🏙️ Akwen: Szczecin i Dąbie 1:1 (start: Centrum Żeglarskie)');
      }).catch((e) => { console.error('[Szczecin 1:1]', e); RP.toast('⚠ Nie udało się wczytać mapy Szczecin 1:1'); });
      return;
    }
    leaveSz();
    if (name === 'dabie') {
      if (!grp) { try { build(); } catch (e) { console.error('[Dąbie]', e); RP.toast('⚠ Nie udało się zbudować akwenu Dąbie'); return; } }
      cur = 'dabie';
      if (swiLand === null) swiLand = window.__rgLand || false;
      hidden = swiScenery(); hidden.forEach((o) => (o.visible = false));
      try { R.bi.visible = false; } catch {}
      grp.visible = true;
      window.__rgLand = isLand;
      window.__rgMini = drawMini;
      window.__rgWaveK = 0.45;
      window.__rgWp = () => randomWater(R.E.x, R.E.z, 450, 16) || [R.E.x, R.E.z];
      window.__rgAkwen = 'dabie';
      if (!inDabie(R.E.x, R.E.z) || opts.reset) teleport(D.start[0] + D.ox, D.start[1] + D.oz, D.start[2] || 0);
      seen.clear();
      if (!opts.quiet) RP.toast('🏞️ Akwen: Jezioro Dąbie (Szczecin) · skala 1:3');
    } else {
      cur = 'swi';
      hidden.forEach((o) => (o.visible = true)); hidden = [];
      if (grp) grp.visible = false;
      window.__rgLand = swiLand || undefined;
      delete window.__rgMini; delete window.__rgWp; window.__rgWaveK = 1; window.__rgAkwen = 'swi';
      if (inDabie(R.E.x, R.E.z)) teleport(0, -40, 0);
      if (!opts.quiet) RP.toast('🌊 Akwen: Świnoujście');
    }
    moveTraffic();
    try { localStorage.setItem(LSK, JSON.stringify(cur)); } catch {}
    paint();
  }

  /* ---------- minimapa (hak w ME) ---------- */
  function drawMini(ctx, r, o, w, h) {
    ctx.fillStyle = '#56713f'; ctx.fillRect(0, 0, w, h);
    // lewy-górny róg minimapy w układzie świata
    const E = R.E, half = w / 2 / o, halfH = h / 2 / o;
    let wx0 = E.x - half, wz1 = E.z + halfH, wx1 = E.x + half, wz0 = E.z - halfH;
    const cx0 = Math.max(wx0, X0), cx1 = Math.min(wx1, X1), cz0 = Math.max(wz0, Z0), cz1 = Math.min(wz1, Z1);
    if (cx1 > cx0 && cz1 > cz0) {
      const [dx, dy] = r(cx0, cz1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(mini, (cx0 - X0) / RES, (Z1 - cz1) / RES, (cx1 - cx0) / RES, (cz1 - cz0) / RES, dx, dy, (cx1 - cx0) * o, (cz1 - cz0) * o);
    }
    return true;
  }

  /* ---------- menu: wybór akwenu ---------- */
  function paint() {
    if (!ui) return;
    ui.querySelectorAll('.rgAk').forEach((b) => b.classList.toggle('sel', b.dataset.ak === cur));
  }
  function menuRow() {
    const anchor = document.getElementById('yClassic');
    const row = document.createElement('div');
    row.className = 'mRow'; row.id = 'akwenRow';
    row.innerHTML = '<span class="rLbl">Akwen</span>' +
      '<button type="button" class="steerOpt rgAk" data-ak="swi">🌊 Świnoujście</button>' +
      '<button type="button" class="steerOpt rgAk" data-ak="dabie">🏞️ Dąbie</button>' +
      '<button type="button" class="steerOpt rgAk" data-ak="szczecin">🏙️ Szczecin 1:1</button>';
    const note = document.createElement('div');
    note.className = 'mRow'; note.style.marginTop = '-6px';
    note.innerHTML = '<span class="rLbl"></span><span style="flex:1;font-size:10px;color:var(--dim)">Dąbie = Małe + Duże Dąbie (Szczecin), brzeg i wyspy z OpenStreetMap, skala 1:3 · misje kampanii są na Świnoujściu · Szczecin 1:1 = mapa 3D Dąbia i Odry z projektu World (dane GUGiK i OSM)</span>';
    if (anchor && anchor.closest('.mRow')) anchor.closest('.mRow').before(row, note);
    else { const mc = document.getElementById('menuCard'); mc && mc.append(row, note); }
    row.addEventListener('click', (e) => { const b = e.target.closest('.rgAk'); if (b) setAkwen(b.dataset.ak); });
    ui = row; paint();
    // misje kampanii są osadzone na Świnoujściu
    const cs = document.getElementById('campStart');
    cs && cs.addEventListener('pointerdown', () => { if (cur === 'dabie' || cur === 'szczecin') setAkwen('swi', { quiet: true }); }, true);
  }

  /* ---------- nazwy miejsc ---------- */
  function tick() {
    if (cur !== 'dabie') return;
    const E = R.E;
    for (const p of places) {
      if (seen.has(p.n)) continue;
      if (Math.hypot(E.x - p.x, E.z - p.z) < p.r) { seen.add(p.n); RP.toast('📍 ' + p.n); break; }
    }
  }

  /* ---------- start ---------- */
  function init() {
    RP = window.__regattaPlus; R = RP.R; T = R.T;
    prepData(); buildMask();
    menuRow();
    RP.onTick(tick);
    window.__rgDabie = { setAkwen, isLand, get cur() { return cur; }, data: D, randomWater, clearance };
    let saved = 'swi'; try { saved = JSON.parse(localStorage.getItem(LSK)) || 'swi'; } catch {}
    if (saved === 'dabie') setAkwen('dabie', { quiet: true });
    else if (saved === 'szczecin') setAkwen('szczecin', { quiet: true });
  }
  (function wait(n) {
    if (window.__regattaPlus && window.__regattaPlus.R && window.__RG_DABIE) { try { init(); } catch (e) { console.error('[Dąbie init]', e); } }
    else if (n < 600) setTimeout(() => wait(n + 1), 100);
  })(0);
})();
