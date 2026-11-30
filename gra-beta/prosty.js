/* ==========================================================================
   REGATTA — PROSTY INTERFEJS (test)
   Na ekranie zostaje tylko: ster, dobierz/luzuj szot, żagle w górę/w dół
   (+ mały przycisk ☰, żeby wrócić do menu).
   Włącz/wyłącz w menu: „Interfejs: Prosty / Pełny” (zapamiętywane).
   ========================================================================== */
(function () {
  'use strict';
  const LS = 'regatta.simpleUI';
  let on = true;
  try { const v = localStorage.getItem(LS); if (v !== null) on = v === '1'; } catch (e) {}

  const css = document.createElement('style');
  css.textContent = `
/* wszystko poza sterem, szotem i żaglami znika */
body.rgSimple #gTop, body.rgSimple #hud, body.rgSimple #rpChip, body.rgSimple #rht,
body.rgSimple #rgInstr, body.rgSimple #mapP, body.rgSimple #sails, body.rgSimple #rpDrawer,
body.rgSimple #gIcons > :not(#gMenu),
body.rgSimple #tzBar > :not(#tzSails),
body.rgSimple #helm h2, body.rgSimple #helm .pCtrl, body.rgSimple #helm .pGrip,
body.rgSimple #center, body.rgSimple #apBtn, body.rgSimple #engBtn { display:none !important; }
body.rgSimple #gIcons { flex-direction:row !important; }
/* komputer: przycisk żagli w panelu steru */
#rgSailsBtn { display:none; }
body.rgSimple #rgSailsBtn { display:inline-block; margin-left:10px; padding:8px 14px; border-radius:10px;
  font:800 13px system-ui; letter-spacing:.06em; color:#dff2ff; background:#124a63; border:1px solid #57c7ff; cursor:pointer; }
body.rgSimple #rgSailsBtn:active { background:#0d3346; }
/* telefon: jeden duży przycisk ŻAGLE */
body.rgSimple #tzBar { width:auto !important; }
body.rgSimple #tzSails { min-width:120px; min-height:52px; font-size:15px !important; }`;
  document.head.appendChild(css);

  function sails() {
    const t = document.getElementById('tzSails');      // ta sama akcja co przycisk ŻAGLE na telefonie (oba żagle)
    if (t) t.click();
    else dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyG' }));
  }

  function apply() {
    document.body.classList.toggle('rgSimple', on);
    document.querySelectorAll('.rgUiOpt').forEach((b) => b.classList.toggle('sel', (b.dataset.ui === 'simple') === on));
    try { localStorage.setItem(LS, on ? '1' : '0'); } catch (e) {}
  }

  function init() {
    // przycisk żagli na komputerze — obok steru
    const hl = document.getElementById('helmLeft');
    if (hl && !document.getElementById('rgSailsBtn')) {
      const b = document.createElement('button');
      b.id = 'rgSailsBtn'; b.type = 'button'; b.textContent = '⛵ ŻAGLE ↑↓'; b.title = 'Postaw / opuść żagle (G)';
      b.addEventListener('click', (e) => { e.stopPropagation(); sails(); b.blur(); });
      hl.appendChild(b);
    }
    // przełącznik w menu
    if (!document.getElementById('rgUiRow')) {
      const r = document.createElement('div');
      r.className = 'mRow'; r.id = 'rgUiRow';
      r.innerHTML = '<span class="rLbl">Interfejs</span>' +
        '<button type="button" class="steerOpt rgUiOpt" data-ui="simple">Prosty</button>' +
        '<button type="button" class="steerOpt rgUiOpt" data-ui="full">Pełny</button>';
      r.addEventListener('click', (e) => { const b = e.target.closest('.rgUiOpt'); if (b) { on = b.dataset.ui === 'simple'; apply(); } });
      const anchor = document.getElementById('rgDevNote') || document.getElementById('vrBtn');
      if (anchor) anchor.before(r); else { const mc = document.getElementById('menuCard'); mc && mc.appendChild(r); }
    }
    apply();
  }

  (function wait(n) {
    // czekamy na moduł gry i na pasek dotykowy (tzSails dodaje warstwa RP)
    if (window.__regatta && window.__regatta.int && document.getElementById('tzSails') && document.getElementById('rgDevNote')) init();
    else if (n < 100) setTimeout(() => wait(n + 1), 100);
    else init();
  })(0);
})();
