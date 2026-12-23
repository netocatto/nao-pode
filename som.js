// sons feitos na hora: tique do relógio, acerto, pulo, a buzina e o fim da vez
(function (G) {
  var AC = G.AudioContext || G.webkitAudioContext, ctx = null, S = { on: true };
  function c() { if (!AC) return null; if (!ctx) try { ctx = new AC(); } catch (e) { return null; } if (ctx.state !== 'running') ctx.resume().catch(function () { }); return ctx; }
  function tom(f, d, tipo, vol, ini, f2) { var x = c(); if (!x || !S.on) return; var t = x.currentTime + (ini || 0), o = x.createOscillator(), g = x.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .015); g.gain.setValueAtTime(vol || .2, t + d * .7); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + d + .05); }
  S.sfx = function (n) {
    if (n === 'tic') tom(1300, .05, 'square', .05);
    else if (n === 'ok') { tom(880, .12, 'triangle', .2); tom(1320, .22, 'triangle', .2, .09); }
    else if (n === 'pula') tom(600, .18, 'sine', .15, 0, 300);
    else if (n === 'buzina') { tom(140, .75, 'sawtooth', .22); tom(147, .75, 'square', .12); }
    else if (n === 'vez') { tom(523, .18, 'triangle', .18); tom(784, .3, 'triangle', .18, .12); }
    else if (n === 'acabou') { tom(392, .5, 'square', .12); tom(262, .7, 'square', .12, .35); }
    else if (n === 'fim') { [392, 523, 659, 784, 659, 1047].forEach(function (f, i) { tom(f, .45, 'triangle', .17, i * .14); }); }
  };
  ['keydown', 'pointerdown', 'click', 'touchend'].forEach(function (t) { G.addEventListener(t, c); });
  G.SOM = S;
})(window);
