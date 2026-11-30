/* =====================================================================
   REGATTA — przyrządy pokładowe (BETA)
   Wzorowane na: grafika/urzadzenia-pokladowe/referencje/
     • WIATR  — styl i60/GMI 20: tarcza 0–180°, sektory bajdewindu,
                LCD z prędkością, przyciski TRUE/APP · VMG · TACK
     • MULTI  — styl i70s: róża kompasu, prędkość, kurs, GWD, głębokość
   Rysowane od zera (SVG), bez logo producentów.
   Dane z gry: window.__RG (eksport z modułu gry: E, se, bl).
   ===================================================================== */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const D = 180 / Math.PI, KN = 1.944;
  const LS = 'regatta.instr.v1';
  let st = { old: true, wind: false, multi: false, x: null, y: null, wMode: 'app', wLcd: 'spd' };
  try { Object.assign(st, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} };
  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const deg360 = r => Math.round(((r * D) % 360 + 360) % 360);
  const pol = (cx, cy, r, aDeg) => [cx + r * Math.sin(aDeg / D), cy - r * Math.cos(aDeg / D)];
  const arc = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pol(cx, cy, r, a0), [x1, y1] = pol(cx, cy, r, a1);
    return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };

  // ---------- style ----------
  const css = document.createElement('style');
  css.textContent = `
#rgInstr{position:fixed;z-index:40;display:flex;gap:8px;padding:6px;border-radius:14px;
  background:linear-gradient(#1b2229,#0d1217);border:1px solid #2c3944;box-shadow:0 6px 18px #0009;
  touch-action:none;user-select:none;-webkit-user-select:none}
#rgInstr.off{display:none}
#rgInstr .ins{width:var(--iw,150px);background:#0b0d0f;border-radius:10px;padding:5px 5px 4px;
  border:2px solid #3b444c;box-shadow:inset 0 0 0 1px #000}
#rgInstr .ins svg{display:block;width:100%;height:auto;border-radius:6px}
#rgInstr .brand{font:700 8px system-ui;letter-spacing:.18em;color:#c9d2d9;text-align:center;margin:0 0 3px;cursor:move}
#rgInstr .keys{display:flex;gap:3px;margin-top:4px}
#rgInstr .keys button{flex:1;font:700 8.5px system-ui;color:#e6edf2;background:linear-gradient(#2a3138,#171c21);
  border:1px solid #000;border-radius:5px;padding:5px 0;min-height:24px;cursor:pointer}
#rgInstr .keys button.act{color:#ffd166}
#rgInstr .keys button:active{background:#0e1215}
#rgInstr .ins.off{display:none}
body.rgNoHud #hud,body.rgNoHud #gTop{display:none!important}
@media (max-width:700px){#rgInstr{--iw:112px;gap:5px;padding:4px}#rgInstr .keys button{font-size:7.5px}}
@media (max-height:500px){#rgInstr{--iw:96px;gap:4px;padding:3px}#rgInstr .keys button{font-size:7px;min-height:20px;padding:3px 0}}
/* otwarte menu: chowamy przyrządy, żeby nie zasłaniały przycisków wyboru (telefon w poziomie) */
body:has(#menu:not([style*="none"])) #rgInstr{display:none!important}
@keyframes rgBlink{50%{opacity:.25}}
#rgInstr .alarm{animation:rgBlink .6s steps(1) infinite}`;
  document.head.appendChild(css);

  // ---------- WIATROMIERZ ----------
  function windSvg() {
    let s = `<svg viewBox="0 0 100 100" xmlns="${NS}"><rect width="100" height="100" fill="#050607"/>`;
    s += `<path d="${arc(50, 50, 43, 20, 60)}" stroke="#2fb85a" stroke-width="6" fill="none"/>`;
    s += `<path d="${arc(50, 50, 43, -60, -20)}" stroke="#d8352f" stroke-width="6" fill="none"/>`;
    for (let a = -180; a < 180; a += 10) {
      const big = a % 30 === 0, [x0, y0] = pol(50, 50, big ? 37 : 40, a), [x1, y1] = pol(50, 50, 46, a);
      s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#f2f4f5" stroke-width="${big ? 1.6 : .8}"/>`;
      if (big && a !== 0 && Math.abs(a) !== 180) {
        const [tx, ty] = pol(50, 50, 30, a);
        s += `<text x="${tx.toFixed(1)}" y="${(ty + 2.4).toFixed(1)}" fill="#f2f4f5" font-size="6.6" font-weight="700" text-anchor="middle" font-family="system-ui">${Math.abs(a)}</text>`;
      }
    }
    s += `<path d="M50 14 C57 26 57 40 54 49 L46 49 C43 40 43 26 50 14Z" fill="none" stroke="#7f8a93" stroke-width=".9"/>`;
    s += `<rect x="33" y="57" width="34" height="17" rx="2" fill="#b9c4b0"/>`;
    s += `<text class="wLcd" x="50" y="70" fill="#111" font-size="11" font-weight="700" text-anchor="middle" font-family="Menlo,monospace">--.-</text>`;
    s += `<text class="wUnit" x="64.5" y="73" fill="#333" font-size="3" font-weight="700" text-anchor="end">KTS</text>`;
    s += `<text class="wMode" x="50" y="82" fill="#ffd166" font-size="4.4" font-weight="700" text-anchor="middle" font-family="system-ui">APP</text>`;
    s += `<g class="wNeedle"><path d="M50 50 L48.6 46 L50 9 L51.4 46Z" fill="#f4f6f7"/></g>`;
    s += `<circle cx="50" cy="50" r="3.6" fill="#3a4048" stroke="#9aa4ad" stroke-width=".7"/></svg>`;
    return s;
  }

  // ---------- MULTI ----------
  function multiSvg() {
    let s = `<svg viewBox="0 0 100 100" xmlns="${NS}"><rect width="100" height="100" fill="#050607"/>`;
    s += `<g class="mRose">`;
    s += `<circle cx="50" cy="60" r="36" fill="#e9ecee"/>`;
    s += `<path d="${arc(50, 60, 34, 20, 60)}" stroke="#2fb85a" stroke-width="3.2" fill="none" class="mGreen"/>`;
    s += `<path d="${arc(50, 60, 34, -60, -20)}" stroke="#d8352f" stroke-width="3.2" fill="none" class="mRed"/>`;
    for (let a = 0; a < 360; a += 10) {
      const big = a % 30 === 0, [x0, y0] = pol(50, 60, big ? 30 : 32, a), [x1, y1] = pol(50, 60, 35.5, a);
      s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#111" stroke-width="${big ? 1.1 : .6}"/>`;
      if (big) {
        const lbl = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || a, [tx, ty] = pol(50, 60, 25.5, a);
        s += `<text x="${tx.toFixed(1)}" y="${(ty + 2).toFixed(1)}" fill="#111" font-size="${typeof lbl === 'string' ? 6.4 : 4.4}" font-weight="700" text-anchor="middle" font-family="system-ui" transform="rotate(${a} ${tx.toFixed(1)} ${ty.toFixed(1)})">${lbl}</text>`;
      }
    }
    s += `</g>`;
    s += `<path d="M50 21.5 L46.5 27 L53.5 27Z" fill="#111"/>`;
    s += `<circle cx="50" cy="60" r="15.5" fill="#d6dadd"/>`;
    s += `<text x="50" y="52" fill="#333" font-size="4" text-anchor="middle" font-family="system-ui">Prędkość</text>`;
    s += `<text class="mSpd" x="48" y="65.5" fill="#111" font-size="13" font-weight="800" text-anchor="middle" font-family="system-ui">0.0</text>`;
    s += `<text x="61" y="70" fill="#111" font-size="3.6" font-weight="700" text-anchor="middle">kn</text>`;
    s += `<path d="M26 100 L32 86 L68 86 L74 100Z" fill="#050607"/>`;
    s += `<text x="34" y="96.5" fill="#e9ecee" font-size="4.6" font-family="system-ui">Kurs</text>`;
    s += `<text class="mHdg" x="56" y="97.5" fill="#fff" font-size="10" font-weight="800" text-anchor="middle" font-family="system-ui">000°</text>`;
    s += `<rect x="2" y="2" width="30" height="17" rx="2" fill="#f4f6f7"/><text class="mGwd" x="17" y="12.5" fill="#111" font-size="9" font-weight="800" text-anchor="middle" font-family="system-ui">000°</text><text x="4" y="17.6" fill="#333" font-size="3.6" font-weight="700">GWD</text>`;
    s += `<rect x="68" y="2" width="30" height="17" rx="2" fill="#f4f6f7" class="mDepBox"/><text class="mDep" x="83" y="12.5" fill="#111" font-size="9" font-weight="800" text-anchor="middle" font-family="system-ui">--.-</text><text x="96" y="17.6" fill="#333" font-size="3.6" font-weight="700" text-anchor="end">Głęb. m</text>`;
    s += `</svg>`;
    return s;
  }

  // ---------- DOM ----------
  const box = document.createElement('div');
  box.id = 'rgInstr';
  box.innerHTML = `
<div class="ins iWind"><div class="brand">WIATR</div>${windSvg()}
  <div class="keys"><button data-k="mode">TRUE/APP</button><button data-k="vmg">VMG</button><button data-k="tack">TACK</button></div></div>
<div class="ins iMulti"><div class="brand">MULTI</div>${multiSvg()}</div>`;

  function place() {
    box.classList.toggle('off', !st.wind && !st.multi);
    box.querySelector('.iWind').classList.toggle('off', !st.wind);
    box.querySelector('.iMulti').classList.toggle('off', !st.multi);
    document.body.classList.toggle('rgNoHud', !st.old);
    document.querySelectorAll('.rgPick').forEach(b => b.classList.toggle('sel', !!st[b.dataset.p]));
    if (st.x === null) {
      // niski ekran (telefon w poziomie): pod przyciskami u góry, żeby nie zasłaniać suwaka szotów
      if (innerHeight < 500) {
        box.style.right = box.style.bottom = '';
        box.style.top = (st.old ? 56 : 8) + 'px';
        box.style.left = Math.max(0, (innerWidth - (box.offsetWidth || 200)) / 2) + 'px';
      }
      else { box.style.right = '60px'; box.style.bottom = '10px'; box.style.left = box.style.top = ''; }
    }
    else {
      const x = Math.min(Math.max(st.x, 0), innerWidth - 60), y = Math.min(Math.max(st.y, 0), innerHeight - 60);
      box.style.left = x + 'px'; box.style.top = y + 'px'; box.style.right = box.style.bottom = '';
    }
  }
  function init() {
    document.body.appendChild(box);
    // wybór przyrządów w menu, w wierszu pod „Pulpit”
    const anchor = document.getElementById('dashOld');
    const row = document.createElement('div');
    row.className = 'mRow';
    row.innerHTML = '<span class="rLbl">Przyrządy</span>' +
      '<button type="button" class="steerOpt rgPick" data-p="old">Wskaźniki</button>' +
      '<button type="button" class="steerOpt rgPick" data-p="wind">Wiatr</button>' +
      '<button type="button" class="steerOpt rgPick" data-p="multi">Multi</button>';
    if (anchor && anchor.closest('.mRow')) anchor.closest('.mRow').after(row);
    row.addEventListener('click', e => {
      const b = e.target.closest('.rgPick'); if (!b) return;
      st[b.dataset.p] = !st[b.dataset.p]; save(); place();
    });
    place();
    box.addEventListener('click', e => {
      const k = e.target.closest('button') && e.target.closest('button').dataset.k;
      if (k === 'mode') { st.wMode = st.wMode === 'app' ? 'true' : 'app'; if (st.wLcd !== 'spd') st.wLcd = 'spd'; }
      else if (k === 'vmg') st.wLcd = st.wLcd === 'vmg' ? 'spd' : 'vmg';
      else if (k === 'tack') st.wLcd = st.wLcd === 'tack' ? 'spd' : 'tack';
      save(); place(); paintKeys();
    });
    // przeciąganie za napisy WIATR/MULTI
    let drag = null;
    box.addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (!e.target.classList.contains('brand')) return;
      const r = box.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', e => {
      if (!drag) return;
      st.x = e.clientX - drag.dx; st.y = e.clientY - drag.dy; place();
    });
    box.addEventListener('pointerup', () => { if (drag) { drag = null; save(); } });
    box.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    addEventListener('resize', place);
    paintKeys();
    requestAnimationFrame(tick);
  }
  const q = s => box.querySelector(s);
  function paintKeys() {
    box.querySelectorAll('.keys button').forEach(b => {
      const k = b.dataset.k;
      b.classList.toggle('act', (k === 'vmg' && st.wLcd === 'vmg') || (k === 'tack' && st.wLcd === 'tack'));
    });
    q('.wMode').textContent = st.wLcd === 'vmg' ? 'VMG' : st.wLcd === 'tack' ? 'HALS' : st.wMode === 'app' ? 'APP' : 'TRUE';
  }

  // ---------- głębokość (sonda) z mapy mielizn gry ----------
  let depth = null, depT = 0;
  function sounding(RG) {
    if (typeof RG.bl !== 'function') return null;
    const E = RG.E;
    for (const r of [4, 8, 15, 25, 40, 60, 90, 130, 180, 250]) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        if (RG.bl(E.x + Math.cos(a) * r, E.z + Math.sin(a) * r)) return Math.min(35, 1.4 + r * 0.11);
      }
    }
    return 32 + Math.sin(E.x * 0.01) * 2 + Math.cos(E.z * 0.013) * 2; // otwarta woda
  }

  // ---------- pętla ----------
  let needle = 0, rose = 0, last = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    const RG = window.__RG;
    if (!RG || (!st.wind && !st.multi)) return;
    const dt = Math.min(0.1, (t - last) / 1000 || 0.016); last = t;
    const E = RG.E, se = RG.se;
    const v = E.v || 0, tws = se.speed || 0;
    const twa = wrap(se.from - E.heading);               // + = z prawej burty
    const ax = tws * Math.cos(twa) + v, ay = tws * Math.sin(twa);
    const awa = Math.atan2(ay, ax), aws = Math.hypot(ax, ay);
    const ang = st.wMode === 'app' ? awa : twa;
    // wskazówka z tłumieniem
    needle += wrap(ang - needle) * Math.min(1, dt * 6);
    q('.wNeedle').setAttribute('transform', `rotate(${(needle * D).toFixed(1)} 50 50)`);
    const lcd = q('.wLcd'), unit = q('.wUnit');
    if (st.wLcd === 'vmg') { lcd.textContent = (v * Math.cos(twa) * KN).toFixed(1); unit.textContent = 'KTS'; }
    else if (st.wLcd === 'tack') {
      const other = 2 * se.from - E.heading;             // kurs po zwrocie: ten sam kąt do wiatru, druga burta
      lcd.textContent = String(deg360(other)).padStart(3, '0') + '°'; unit.textContent = '';
    } else { lcd.textContent = ((st.wMode === 'app' ? aws : tws) * KN).toFixed(1); unit.textContent = 'KTS'; }

    // MULTI
    const hdg = E.heading;
    rose += wrap(-hdg - rose) * Math.min(1, dt * 8);
    q('.mRose').setAttribute('transform', `rotate(${(rose * D).toFixed(1)} 50 60)`);
    // sektory bajdewindu na róży: wokół kierunku, z którego wieje wiatr
    const wf = se.from * D;
    q('.mGreen').setAttribute('d', arc(50, 60, 34, wf + 20, wf + 60));
    q('.mRed').setAttribute('d', arc(50, 60, 34, wf - 60, wf - 20));
    q('.mSpd').textContent = (v * KN).toFixed(1);
    q('.mHdg').textContent = String(deg360(hdg)).padStart(3, '0') + '°';
    q('.mGwd').textContent = String(deg360(se.from)).padStart(3, '0') + '°';
    depT -= dt;
    if (depT <= 0) { depT = 0.25; depth = sounding(RG); }
    const dep = q('.mDep');
    dep.textContent = depth === null ? '--.-' : depth.toFixed(1);
    q('.mDepBox').classList.toggle('alarm', depth !== null && depth < 3);
  }

  if (document.body) init(); else addEventListener('DOMContentLoaded', init);
})();
