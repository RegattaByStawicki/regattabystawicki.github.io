/* Tryb ducha (tylko komputer): swobodny lot kamery nad mapą. Przycisk 👻 albo klawisz H.
   WASD/strzałki ruch, mysz (kliknij w widok) rozglądanie, Spacja/E w górę, C/Q w dół, Shift szybko, kółko = prędkość.
   Łódź stoi w miejscu (jej klawisze są wyłączone), po wyjściu kamera wraca do łodzi. */
(function () {
  if (matchMedia('(pointer: coarse)').matches) return;
  var on = false, yaw = 0, pitch = 0, speed = 40, keys = {}, saved = null, cam = null, btn;
  function RG() { return window.__RG; }
  function toast(t) { var d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);background:rgba(10,20,40,.9);color:#fff;padding:8px 14px;border-radius:10px;font:13px system-ui;z-index:99999;pointer-events:none'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 5000); }
  function toggle() {
    var g = RG(); if (!g || !g.cam) return;
    cam = g.cam;
    if (!on) {
      var d = new cam.position.constructor(); cam.getWorldDirection(d);
      yaw = Math.atan2(-d.x, -d.z); pitch = Math.asin(Math.max(-1, Math.min(1, d.y)));
      saved = { x: g.E.x, z: g.E.z, v: g.E.v }; on = true; btn.style.background = '#1f6feb';
      toast('👻 Duch: WASD, mysz (kliknij w widok), Spacja/C góra-dół, Shift szybko, kółko = prędkość, H = wyjście');
    } else {
      on = false; btn.style.background = 'rgba(10,20,40,.8)';
      if (document.pointerLockElement) document.exitPointerLock();
      g.E.x = saved.x; g.E.z = saved.z; g.E.v = 0; keys = {};
    }
  }
  window.addEventListener('keydown', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'KeyH') { toggle(); e.stopImmediatePropagation(); return; }
    if (!on) return;
    keys[e.code] = 1; e.stopImmediatePropagation(); if (e.code === 'Space') e.preventDefault();
  }, true);
  window.addEventListener('keyup', function (e) { if (on) { delete keys[e.code]; e.stopImmediatePropagation(); } }, true);
  window.addEventListener('mousemove', function (e) {
    if (!on || !document.pointerLockElement) return;
    yaw -= e.movementX * 0.0022; pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * 0.0022));
  });
  window.addEventListener('wheel', function (e) { if (on) speed = Math.max(3, Math.min(600, speed * (e.deltaY < 0 ? 1.2 : 1 / 1.2))); }, { passive: true });
  window.addEventListener('mousedown', function (e) {
    if (!on || e.target.tagName !== 'CANVAS') return;
    e.target.requestPointerLock && e.target.requestPointerLock();
  });
  var last = performance.now();
  window.__rgGhostTick = function (c) {
    var now = performance.now(), dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (!on) return;
    var g = RG(), E = g.E;
    c.rotation.order = 'YXZ'; c.rotation.set(pitch, yaw, 0);
    var f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    var s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    var u = (keys.Space || keys.KeyE ? 1 : 0) - (keys.KeyC || keys.KeyQ ? 1 : 0);
    var v = speed * (keys.ShiftLeft || keys.ShiftRight ? 6 : 1) * dt;
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch);
    var dx = -sy * cp, dz = -cy * cp, dy = Math.sin(pitch);
    c.position.x += dx * f * v + cy * s * v; c.position.z += dz * f * v - sy * s * v; c.position.y += dy * f * v + u * v;
    if (c.position.y < 1) c.position.y = 1;
    E.x = c.position.x; E.z = c.position.z; E.v = 0;   // mapa i woda doczytują się wokół ducha
    c.updateMatrixWorld(true);
  };
  function mk() {
    btn = document.createElement('button'); btn.textContent = '👻 Duch (H)'; btn.title = 'Swobodny lot nad mapą';
    btn.style.cssText = 'position:fixed;left:12px;top:12px;z-index:9999;padding:6px 10px;border:1px solid rgba(255,255,255,.3);border-radius:10px;background:rgba(10,20,40,.8);color:#fff;font:13px system-ui;cursor:pointer';
    btn.onclick = toggle; document.body.appendChild(btn);
  }
  if (document.body) mk(); else addEventListener('DOMContentLoaded', mk);
})();
