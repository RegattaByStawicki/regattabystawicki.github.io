/* ==========================================================================
   REGATTA — jedna grafika + automatyczny układ: komputer / telefon
   • Grafika: zawsze ŻYWA (najlepsza), bez automatycznego obniżania.
   • Układ wykrywany z urządzenia:
       telefon/tablet (dotyk)  → pulpit „Nowy · mobilny” + sterowanie telefonowe
       komputer (mysz)         → pulpit „Klasyczny” + sterowanie komputerowe
   • Z menu znikają wiersze: Grafika, Pulpit, Sterowanie (Telefon/Komputer),
     a na komputerze także Ekran (obrót) — wszystko dzieje się samo.
   ========================================================================== */
(function () {
  'use strict';
  const mm = (q) => window.matchMedia && matchMedia(q).matches;
  const isPhone = () =>
    (navigator.userAgentData && navigator.userAgentData.mobile) ||
    /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ||   // iPad udający Maca
    (mm('(pointer:coarse)') && !mm('(any-pointer:fine)'));

  const row = (id) => { const el = document.getElementById(id); return el && el.closest('.mRow'); };
  const hide = (el) => { if (el) el.style.display = 'none'; };
  const click = (id) => { const el = document.getElementById(id); el && el.click(); };

  function tidyMenu(phone) {
    // Grafika: wiersz z przyciskami + opis ŻYWEJ pod spodem
    const g = row('gfxLive');
    if (g) {
      let n = g.nextElementSibling;
      while (n && !n.classList.contains('mRow')) n = n.nextElementSibling;   // pomija przycisk VR i pusty div
      if (n && /ŻYWA = maks/.test(n.textContent)) hide(n);
      hide(g);
    }
    hide(row('dashOld'));                 // Pulpit
    hide(row('schPC'));                   // Sterowanie: Telefon / Komputer
    if (!phone) { const o = document.querySelector('[data-orient]'); hide(o && o.closest('.mRow')); }  // Ekran
    // podpis, żeby było wiadomo co się dzieje
    const vr = document.getElementById('vrBtn');
    if (vr && !document.getElementById('rgDevNote')) {
      const d = document.createElement('div');
      d.id = 'rgDevNote'; d.className = 'mRow';
      d.innerHTML = '<span class="rLbl">Układ</span><span style="flex:1;font-size:11px;color:var(--dim)">' +
        (phone ? '📱 Telefon — pulpit i sterowanie dotykowe' : '💻 Komputer — pulpit klasyczny, sterowanie z klawiatury/myszy') +
        ' · grafika ŻYWA (ustawiane automatycznie)</span>';
      vr.before(d);
    }
  }

  function apply() {
    const phone = isPhone();
    document.body.classList.toggle('rgPhone', phone);
    document.body.classList.toggle('rgPC', !phone);
    click(phone ? 'dashNew' : 'dashOld');
    click(phone ? 'schPhone' : 'schPC');
    // grafika ŻYWA na stałe (kliknięcie wyłącza też automatyczne obniżanie)
    const R = window.__regatta && window.__regatta.int;
    if (R && R.$s) R.$s('live', true); else click('gfxLive');
    tidyMenu(phone);
  }

  (function wait(n) {
    // przyciski menu dostają obsługę dopiero po starcie modułu gry
    if (window.__regatta && window.__regatta.int) { try { apply(); } catch (e) { console.error('[układ]', e); } setTimeout(() => { try { apply(); } catch (e) {} }, 1500); }
    else if (n < 600) setTimeout(() => wait(n + 1), 100);
  })(0);
})();
