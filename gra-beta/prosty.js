/* ==========================================================================
   REGATTA — PROSTY INTERFEJS (wg makiety: STER · TRIM ŻAGLA · PRZECHYŁ · SZOT)
   • STER L—P: przytrzymaj ◀/▶ (lub A/D, ←/→) — skręt narasta; puść → ster
     płynnie wraca na środek. Pasek skali można też przeciągać.
   • WIATR: strzałka przy dziobie pokazuje, skąd wieje względem jachtu.
   • TRIM ŻAGLA: podpowiedź z tego samego wzoru co auto-trym gry.
   • PRZECHYŁ: łuk ze strefą zieloną/czerwoną, strona P/L.
   • SZOT: suwak DOBIERZ/LUZUJ z zieloną strefą zalecanego ustawienia.
   • ⛵ ŻAGLE: postaw / opuść oba żagle.
   Przełącznik w menu: „Interfejs: Prosty / Pełny” (zapamiętywany).
   ========================================================================== */
(function () {
  'use strict';
  const LS = 'regatta.simpleUI';
  let on = true;
  try { const v = localStorage.getItem(LS); if (v !== null) on = v === '1'; } catch (e) {}
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const $ = (id) => document.getElementById(id);
  let I = null, ui = null, dragDeg = null, holdL = false, holdR = false, tgtS = null, lastT = 0;

  /* ---------------- wygląd ---------------- */
  const css = document.createElement('style');
  css.textContent = `
html body.rgSimple.rgSimple.rgSimple #gTop, html body.rgSimple.rgSimple.rgSimple #hud, html body.rgSimple.rgSimple.rgSimple #rpChip, html body.rgSimple.rgSimple.rgSimple #rht,
html body.rgSimple.rgSimple.rgSimple #rgInstr, html body.rgSimple.rgSimple.rgSimple #mapP, html body.rgSimple.rgSimple.rgSimple #sails, html body.rgSimple.rgSimple.rgSimple #rpDrawer,
html body.rgSimple.rgSimple.rgSimple #gIcons > :not(#gMenu), html body.rgSimple.rgSimple.rgSimple #helm,
html body.rgSimple.rgSimple.rgSimple #tz, html body.rgSimple.rgSimple.rgSimple #tzHint, html body.rgSimple.rgSimple.rgSimple #tzBar, html body.rgSimple.rgSimple.rgSimple #gHelm, html body.rgSimple.rgSimple.rgSimple #gSheet { display:none !important; }
body.rgSimple #gIcons { flex-direction:row !important; }
#rgSUI { display:none; }
body.rgSimple.rgPlaying #rgSUI { display:flex; }
#rgSUI { position:fixed; z-index:12; left:50%; bottom:max(12px, env(safe-area-inset-bottom)); transform:translateX(-50%);
  gap:14px; align-items:stretch; font-family:system-ui,-apple-system,"Segoe UI",sans-serif; color:#cfe6ff;
  user-select:none; -webkit-user-select:none; touch-action:none; --g:#3dd17a; --r:#e0484a; --c:#7cc8ff; }
#rgSUI .pnl { background:linear-gradient(180deg,rgba(18,44,74,.86),rgba(10,28,50,.9)); border:1px solid rgba(124,200,255,.35);
  border-radius:20px; box-shadow:0 8px 30px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08); backdrop-filter:blur(6px); }
#rgSter { width:340px; padding:14px 18px 12px; position:relative; }
#rgSUI h3 { margin:0; font-size:19px; font-weight:800; letter-spacing:.04em; color:#9fd4ff; }
#rgSUI .sec { margin-top:10px; }
/* skala steru */
#rgScale { position:relative; height:44px; margin:6px 64px 0 0; cursor:ew-resize; }
#rgScale svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
#rgMark { position:absolute; top:19px; width:0; height:0; border-left:9px solid transparent; border-right:9px solid transparent;
  border-bottom:22px solid #4aa8ff; transform:translateX(-50%); filter:drop-shadow(0 0 4px rgba(74,168,255,.7)); }
#rgStRow { display:flex; gap:8px; margin-top:8px; }
#rgStRow button { flex:1; min-height:46px; border-radius:12px; border:1px solid rgba(124,200,255,.45); background:rgba(18,74,99,.75);
  color:#dff2ff; font:800 15px system-ui; letter-spacing:.05em; touch-action:none; cursor:pointer; }
#rgStRow button.on { background:#1f6f99; border-color:#9fe0ff; }
#rgStRow #rgSailB { flex:1.25; font-size:13px; }
#rgStRow #rgSailB.down { border-color:#ffb347; color:#ffd9a0; }
/* wiatr */
#rgWind { position:absolute; top:10px; right:12px; width:62px; text-align:center; font-size:11px; font-weight:700; letter-spacing:.08em; color:#9fd4ff; }
#rgWind svg { width:62px; height:66px; display:block; }
/* trym */
#rgHint { display:flex; align-items:center; gap:8px; margin-top:4px; font-weight:800; font-size:15px; letter-spacing:.03em; min-height:24px; }
#rgHint .ar { font-size:22px; line-height:1; }
/* przechył */
#rgHeel { position:relative; height:86px; margin-top:2px; }
#rgHeel svg { width:100%; height:100%; display:block; }
#rgHeelV { position:absolute; left:0; right:0; bottom:2px; text-align:center; font-size:30px; font-weight:800; color:#eef6ff; }
#rgHeelV small { font-size:20px; color:#9fd4ff; margin-left:4px; }
/* szot */
#rgSzot { width:96px; padding:12px 8px 10px; display:flex; flex-direction:column; align-items:center; }
#rgSzot .lb { font-size:12px; font-weight:800; letter-spacing:.06em; color:var(--g); margin:6px 0; }
#rgSzot .lb.dn { color:#ffb347; }
#rgTrack { position:relative; flex:1; width:56px; min-height:120px; cursor:ns-resize; touch-action:none; }
#rgTrack .rail { position:absolute; left:50%; top:0; bottom:0; width:10px; transform:translateX(-50%); border-radius:6px;
  background:rgba(4,14,26,.8); border:1px solid rgba(124,200,255,.35); }
#rgTrack .tick { position:absolute; left:6px; width:10px; height:1px; background:rgba(159,212,255,.5); }
#rgZone { position:absolute; left:-4px; right:-4px; background:linear-gradient(90deg,rgba(61,209,122,.15),rgba(61,209,122,.55),rgba(61,209,122,.15));
  border-top:1px solid rgba(61,209,122,.8); border-bottom:1px solid rgba(61,209,122,.8); border-radius:4px; transition:top .25s, height .25s; }
#rgThumb { position:absolute; left:50%; width:34px; height:34px; border-radius:50%; transform:translate(-50%,-50%);
  background:radial-gradient(circle at 40% 35%,#7cc8ff,#1d6fb3); border:2px solid #cfe9ff; box-shadow:0 0 10px rgba(124,200,255,.6); }
#rgSzVal { font-size:28px; font-weight:800; color:var(--g); margin-top:2px; }
/* telefon w pionie */
@media (max-width:520px) {
  #rgSUI { left:8px; right:8px; transform:none; gap:8px; }
  #rgSter { flex:1; width:auto; padding:10px 12px 10px; }
  #rgSUI h3 { font-size:15px; }
  #rgScale { margin-right:56px; height:38px; }
  #rgWind, #rgWind svg { width:52px; } #rgWind svg { height:56px; }
  #rgHeel { height:66px; } #rgHeelV { font-size:24px; } #rgHint { font-size:13px; }
  #rgSzot { width:82px; }
}
/* niski ekran (telefon w poziomie): ster w lewym dolnym rogu, szot w prawym, środek ekranu wolny */
@media (max-height:500px) {
  #rgSUI { left:0; right:0; transform:none; bottom:max(6px, env(safe-area-inset-bottom)); justify-content:space-between; align-items:flex-end;
    padding:0 max(8px, env(safe-area-inset-right)) 0 max(8px, env(safe-area-inset-left)); pointer-events:none; gap:0; }
  #rgSUI .pnl { pointer-events:auto; border-radius:14px; background:linear-gradient(180deg,rgba(18,44,74,.62),rgba(10,28,50,.7)); }
  #rgSter { width:230px; padding:6px 10px 8px; }
  #rgSUI h3 { font-size:11px; } #rgSUI .sec { margin-top:2px; }
  #rgScale { height:26px; margin:2px 48px 0 0; } #rgMark { top:11px; border-left-width:7px; border-right-width:7px; border-bottom-width:13px; }
  #rgStRow { margin-top:4px; gap:6px; } #rgStRow button { min-height:40px; font-size:12px; border-radius:10px; }
  #rgWind { top:4px; right:6px; width:44px; font-size:8px; } #rgWind svg { width:44px; height:40px; }
  #rgHeel, #rgSUI .sec:has(#rgHeel) { display:none; }
  #rgHint { font-size:10px; min-height:14px; gap:4px; } #rgHint .ar { font-size:14px; }
  #rgSzot { width:62px; height:min(200px, calc(100vh - 90px)); padding:6px 4px; }
  #rgSzot .lb { font-size:9px; margin:2px 0; } #rgTrack { width:46px; min-height:0; } #rgThumb { width:30px; height:30px; } #rgSzVal { font-size:15px; }
}`;
  document.head.appendChild(css);

  /* ---------------- budowa panelu ---------------- */
  function scaleSvg() {
    let t = '<line x1="0" y1="18" x2="100%" y2="18" stroke="#7cc8ff" stroke-width="1.5"/>';
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12 * 100).toFixed(2) + '%', big = i === 0 || i === 6 || i === 12;
      t += `<line x1="${x}" y1="${big ? 8 : 13}" x2="${x}" y2="18" stroke="#7cc8ff" stroke-width="${big ? 1.6 : 1}"/>`;
    }
    return `<svg>${t}<text x="0" y="40" fill="#9fd4ff" font-size="14" font-weight="700">L</text>
      <text x="50%" y="7" fill="#cfe6ff" font-size="12" font-weight="700" text-anchor="middle">0</text>
      <text x="100%" y="40" fill="#9fd4ff" font-size="14" font-weight="700" text-anchor="end">P</text></svg>`;
  }
  function arcPath(r, a0, a1) {     // kąty w stopniach od pionu (0 = góra), środek (100,100)
    const p = (a) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const HA = 70, HMAX = 40;   // łuk ±70° odpowiada przechyłowi ±40°
  const hAng = (deg) => clamp(deg, -HMAX, HMAX) / HMAX * HA;
  function heelSvg() {
    let ticks = '';
    for (let d = -40; d <= 40; d += 5) {
      const a = hAng(d) * Math.PI / 180, r0 = d % 10 ? 74 : 70;
      ticks += `<line x1="${100 + r0 * Math.sin(a)}" y1="${100 - r0 * Math.cos(a)}" x2="${100 + 80 * Math.sin(a)}" y2="${100 - 80 * Math.cos(a)}" stroke="#9fd4ff" stroke-width="1.2" opacity=".7"/>`;
    }
    return `<svg viewBox="10 12 180 92" preserveAspectRatio="xMidYMax meet">
      <path d="${arcPath(84, -HA, HA)}" fill="none" stroke="rgba(4,14,26,.8)" stroke-width="12" stroke-linecap="round"/>
      <path d="${arcPath(84, hAng(-40), hAng(-28))}" fill="none" stroke="#e0484a" stroke-width="7"/>
      <path d="${arcPath(84, hAng(28), hAng(40))}" fill="none" stroke="#e0484a" stroke-width="7"/>
      <path d="${arcPath(84, hAng(-12), hAng(12))}" fill="none" stroke="#3dd17a" stroke-width="7"/>
      ${ticks}
      <g id="rgHeelN"><line x1="100" y1="10" x2="100" y2="30" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
    </svg>`;
  }
  function windSvg() {
    return `<svg viewBox="0 0 80 86">
      <path d="M40 30 C 52 40 54 58 52 76 L 28 76 C 26 58 28 40 40 30 Z" fill="none" stroke="#9fd4ff" stroke-width="2.2"/>
      <line x1="40" y1="34" x2="40" y2="74" stroke="#9fd4ff" stroke-width="1.2" opacity=".6"/>
      <g id="rgWindA"><line x1="40" y1="2" x2="40" y2="20" stroke="#7cc8ff" stroke-width="2.5"/>
        <path d="M33 16 L40 26 L47 16 Z" fill="#7cc8ff"/></g>
    </svg>`;
  }
  function build() {
    ui = document.createElement('div'); ui.id = 'rgSUI';
    ui.innerHTML = `
    <div id="rgSter" class="pnl">
      <h3>STER</h3>
      <div id="rgWind">${windSvg()}WIATR</div>
      <div id="rgScale">${scaleSvg()}<div id="rgMark"></div></div>
      <div id="rgStRow"><button type="button" id="rgL">◀ L</button><button type="button" id="rgSailB">⛵ ŻAGLE</button><button type="button" id="rgR">P ▶</button></div>
      <div class="sec"><h3>TRIM ŻAGLA</h3><div id="rgHint"><span class="ar"></span><span class="tx"></span></div></div>
      <div class="sec"><h3>PRZECHYŁ</h3><div id="rgHeel">${heelSvg()}<div id="rgHeelV">0°</div></div></div>
    </div>
    <div id="rgSzot" class="pnl">
      <h3>SZOT</h3>
      <div class="lb">DOBIERZ</div>
      <div id="rgTrack"><div class="rail"></div><div id="rgZone"></div><div id="rgThumb"></div></div>
      <div class="lb dn">LUZUJ</div>
      <div id="rgSzVal">0%</div>
    </div>`;
    document.body.appendChild(ui);
    const tr = $('rgTrack');
    for (let i = 0; i <= 10; i++) { const t = document.createElement('div'); t.className = 'tick'; t.style.top = i * 10 + '%'; tr.appendChild(t); }
    wire();
  }

  /* ---------------- obsługa ---------------- */
  function holdBtn(el, side) {
    const set = (v) => {
      if (side < 0) holdL = v; else holdR = v;
      el.classList.toggle('on', v);
      if (I) { I.dn.ArrowLeft = holdL; I.dn.ArrowRight = holdR; }   // gra sama narasta skręt i wyłącza AP
    };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) {} set(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => el.addEventListener(ev, () => set(false)));
  }
  function wire() {
    holdBtn($('rgL'), -1); holdBtn($('rgR'), 1);
    $('rgSailB').addEventListener('click', (e) => {
      e.stopPropagation();
      const t = $('tzSails'); if (t) t.click(); else dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyG' }));
    });
    const sc = $('rgScale');
    const degAt = (e) => { const r = sc.getBoundingClientRect(); return clamp(((e.clientX - r.left) / r.width * 2 - 1) * 90, -90, 90); };
    sc.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { sc.setPointerCapture(e.pointerId); } catch (x) {} dragDeg = degAt(e); I.yo(); I.xo(dragDeg); });
    sc.addEventListener('pointermove', (e) => { if (dragDeg !== null) { dragDeg = degAt(e); I.xo(dragDeg); } });
    ['pointerup', 'pointercancel'].forEach((ev) => sc.addEventListener(ev, () => { dragDeg = null; }));
    const tr = $('rgTrack');
    let dragS = false;
    const setS = (e) => {
      const r = tr.getBoundingClientRect(); I.cs(clamp((e.clientY - r.top) / r.height, 0, 1));
      const RP = window.__regattaPlus; if (RP && RP.now) RP.lastSheetInput = RP.now();   // auto-trym czeka
    };
    tr.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { tr.setPointerCapture(e.pointerId); } catch (x) {} dragS = true; setS(e); });
    tr.addEventListener('pointermove', (e) => { if (dragS) setS(e); });
    ['pointerup', 'pointercancel'].forEach((ev) => tr.addEventListener(ev, () => { dragS = false; }));
  }

  /* ---------------- pętla: odczyty + powrót steru ---------------- */
  function frame(now) {
    requestAnimationFrame(frame);
    if (!I || !on) return;
    const dt = Math.min((now - (lastT || now)) / 1000, 0.05); lastT = now;
    const menuOpen = (() => { const m = $('menu'); return m && m.style.display !== 'none' && getComputedStyle(m).display !== 'none'; })();
    document.body.classList.toggle('rgPlaying', !menuOpen);
    if (menuOpen) return;
    const E = I.E, dn = I.dn;
    // przeciąganie skali: trzymaj ustawienie mimo samopowrotu gry
    if (dragDeg !== null) I.xo(dragDeg);
    // puszczony ster wraca płynnie na środek (także na jachtach z kołem), ale nie walczy z autopilotem / trzymaniem kursu
    const keys = dn.ArrowLeft || dn.ArrowRight || dn.KeyA || dn.KeyD;
    if (!keys && dragDeg === null && !(I.apMode > 0) && I.it.hold === null && Math.abs(I.it.target) > 0.5) {
      const k = Math.min(1.4 + Math.max(E.v, 0) * 0.9, 7);
      I.hs(I.it.target * (1 - Math.min(dt * k, 1)));
    }
    // STER
    $('rgMark').style.left = (50 + clamp(E.rudder, -90, 90) / 90 * 50) + '%';
    // WIATR (Pn > 0 = wiatr z prawej burty)
    const twa = I.Pn() * 180 / Math.PI;
    $('rgWindA').setAttribute('transform', `rotate(${twa.toFixed(1)} 40 53)`);
    // TRIM (ten sam wzór co auto-trym gry; E.sheet: 0 = dobrany, 1 = wyluzowany)
    const up = E.fokTarget > 0 || E.grotTarget > 0;
    const raw = clamp((Math.abs(twa) - 30) / 150, 0, 1) + 0.03;
    tgtS = tgtS === null ? raw : tgtS + (raw - tgtS) * Math.min(dt * 1.5, 1);
    const tol = 0.05, lo = clamp(tgtS - tol, 0, 1), hi = clamp(tgtS + tol, 0, 1);
    const z = $('rgZone'); z.style.display = up ? '' : 'none'; z.style.top = lo * 100 + '%'; z.style.height = (hi - lo) * 100 + '%';
    let ar = '', tx = '', col = '#3dd17a';
    if (!up) { ar = '⛵'; tx = 'ŻAGLE OPUSZCZONE — postaw'; col = '#ffd9a0'; }
    else if (Math.abs(twa) < 32) { ar = '↷'; tx = 'ZA OSTRO — odpadnij od wiatru'; col = '#ff8a6a'; }
    else if (E.sheet > hi) { ar = '⬆'; tx = 'DOBIERZ TROCHĘ'; }
    else if (E.sheet < lo) { ar = '⬇'; tx = 'LUZUJ TROCHĘ'; col = '#ffb347'; }
    else { ar = '✔'; tx = 'TRZYMAJ'; }
    const h = $('rgHint'); h.style.color = col; h.querySelector('.ar').textContent = ar; h.querySelector('.tx').textContent = tx;
    $('rgSailB').classList.toggle('down', !up); $('rgSailB').textContent = up ? '⛵ OPUŚĆ' : '⛵ POSTAW';
    // PRZECHYŁ (E.heel > 0 = na prawą burtę)
    const heel = (E.heel || 0) * 180 / Math.PI;
    $('rgHeelN').setAttribute('transform', `rotate(${hAng(heel).toFixed(1)} 100 100)`);
    const ah = Math.round(Math.abs(heel));
    $('rgHeelV').innerHTML = ah + '°' + (ah ? `<small>${heel > 0 ? 'P' : 'L'}</small>` : '');
    $('rgHeelV').style.color = ah >= 28 ? '#ff6b6b' : '#eef6ff';
    // SZOT
    $('rgThumb').style.top = E.sheet * 100 + '%';
    $('rgSzVal').textContent = Math.round(E.sheet * 100) + '%';
  }

  /* ---------------- przełącznik w menu ---------------- */
  function apply() {
    document.body.classList.toggle('rgSimple', on);
    document.querySelectorAll('.rgUiOpt').forEach((b) => b.classList.toggle('sel', (b.dataset.ui === 'simple') === on));
    if (!on && I) { I.dn.ArrowLeft = I.dn.ArrowRight = false; }
    try { localStorage.setItem(LS, on ? '1' : '0'); } catch (e) {}
  }
  function init() {
    I = window.__regatta.int;
    build();
    if (!$('rgUiRow')) {
      const r = document.createElement('div');
      r.className = 'mRow'; r.id = 'rgUiRow';
      r.innerHTML = '<span class="rLbl">Interfejs</span>' +
        '<button type="button" class="steerOpt rgUiOpt" data-ui="simple">Prosty</button>' +
        '<button type="button" class="steerOpt rgUiOpt" data-ui="full">Pełny</button>';
      r.addEventListener('click', (e) => { const b = e.target.closest('.rgUiOpt'); if (b) { on = b.dataset.ui === 'simple'; apply(); } });
      const anchor = $('rgDevNote') || $('vrBtn');
      if (anchor) anchor.before(r); else { const mc = $('menuCard'); mc && mc.appendChild(r); }
    }
    apply();
    requestAnimationFrame(frame);
  }
  (function wait(n) {
    if (window.__regatta && window.__regatta.int && $('tzSails') && $('rgDevNote')) init();
    else if (n < 100) setTimeout(() => wait(n + 1), 100);
    else if (window.__regatta && window.__regatta.int) init();
    else setTimeout(() => wait(n + 1), 300);
  })(0);
})();
