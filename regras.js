// Regras do Não Pode (o Tabu brasileiro). Quem descreve faz o time adivinhar a palavra sem falar as 5 proibidas.
// Modos: 'sorteio' (2 times sorteados), 'escolhe' (cada um escolhe o time), 'todos' (sem times: quem descreve e quem acerta ganham ponto).
(function (G) {
  var R = { MIN: 3, MAX: 16, TEMPOS: [30, 45, 60, 90], VOLTAS: [1, 2, 3], NOMES: ['Time Azul', 'Time Laranja'], CORES: ['#2f80ed', '#ff8a1f'] };
  function mistura(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  R.carta = function (id) { var p = id.split(':'), l = G.NP_CARTAS[p[0]], c = l && l[+p[1]]; if (!c) return null; c = c.split('|'); return { id: id, c: p[0], w: c[0], nao: c.slice(1) }; };
  R.sorteia = function (ids) { var l = mistura(ids.slice()), t = {}; l.forEach(function (u, i) { t[u] = i % 2; }); return t; };
  R.lado = function (P, k) { return P.ids.filter(function (u) { return P.time[u] === k; }); };
  // o = { modo, tempo, voltas, cats, fora (cartas já vistas nesta sessão), time: {uid: 0|1} }
  R.nova = function (ids, o) {
    var deck = []; (o.cats.length ? o.cats : G.NP_CATS.map(function (c) { return c[0]; })).forEach(function (c) { (G.NP_CARTAS[c] || []).forEach(function (_, i) { deck.push(c + ':' + i); }); });
    var fora = o.fora || [], novas = deck.filter(function (x) { return fora.indexOf(x) < 0; }), velhas = deck.filter(function (x) { return fora.indexOf(x) >= 0; });
    var P = { modo: o.modo, ids: ids.slice(), time: {}, tempo: o.tempo, voltas: o.voltas, deck: mistura(novas).concat(mistura(velhas)), k: 0, n: 0, f: '', vez: 0, cont: [0, 0], lado0: Math.round(Math.random()), desc: null, fiscal: null, carta: null, pulos: 0, log: [], hist: [] };
    if (P.modo === 'todos') { P.pts = {}; ids.forEach(function (u) { P.pts[u] = 0; }); P.total = ids.length * o.voltas; }
    else { P.pts = [0, 0]; ids.forEach(function (u) { P.time[u] = o.time && o.time[u] != null ? o.time[u] : 0; }); P.total = 2 * Math.max(R.lado(P, 0).length, R.lado(P, 1).length, 1) * o.voltas; }
    return P;
  };
  R.poe = function (P, u, t) { if (P.ids.indexOf(u) >= 0) return; P.ids.push(u); if (P.modo === 'todos') P.pts[u] = 0; else P.time[u] = t != null ? t : (R.lado(P, 0).length <= R.lado(P, 1).length ? 0 : 1); };
  function tira(P) { if (!P.deck.length) P.deck = mistura(P.hist.map(function (h) { return h.id; })); return P.deck.shift(); }
  // próxima vez: escolhe quem descreve (pulando quem não está presente)
  R.proxima = function (P, pres) {
    P.n++; P.carta = null; P.log = []; P.pulos = 0;
    if (P.k >= P.total) return R.acaba(P);
    var ok = function (u) { return !pres || pres.indexOf(u) >= 0; };
    if (P.modo === 'todos') {
      var l = P.ids, i, t = 0; do { i = P.vez % l.length; P.vez++; t++; } while (!ok(l[i]) && t <= l.length);
      P.desc = l[i]; var j = i, f = null; for (t = 1; t < l.length; t++) { var x = l[(i + t) % l.length]; if (ok(x)) { f = x; break; } } P.fiscal = f; j = 0;
    } else {
      var lado = (P.k + P.lado0) % 2, m = R.lado(P, lado).filter(ok); if (!m.length) { lado = 1 - lado; m = R.lado(P, lado).filter(ok); }
      if (!m.length) return R.acaba(P); P.desc = m[P.cont[lado] % m.length]; P.cont[lado]++; P.lado = lado; P.fiscal = null;
    }
    P.k++; P.f = 'prepara';
  };
  R.comeca = function (P) { if (P.f !== 'prepara') return false; P.f = 'joga'; P.carta = tira(P); P.n++; return true; };
  function outra(P) { P.carta = tira(P); P.n++; }
  function anota(P, r, quem) { P.log.push({ id: P.carta, r: r, quem: quem || '' }); P.hist.push({ id: P.carta, r: r }); }
  // acertou: no modo de times, ponto do time; sem times, ponto de quem descreveu e de quem adivinhou
  R.acerta = function (P, quem) {
    if (P.f !== 'joga') return false;
    if (P.modo === 'todos') { if (!quem || quem === P.desc || P.ids.indexOf(quem) < 0) return false; P.pts[P.desc]++; P.pts[quem]++; } else P.pts[P.lado]++;
    anota(P, 'ok', quem); outra(P); return true;
  };
  R.pula = function (P) {
    if (P.f !== 'joga') return false; var paga = P.pulos >= 1; P.pulos++;
    if (paga) { if (P.modo === 'todos') P.pts[P.desc] = Math.max(0, P.pts[P.desc] - 1); else P.pts[1 - P.lado]++; }
    anota(P, paga ? 'pulou' : 'gratis'); outra(P); return true;
  };
  R.podeBuzinar = function (P, u) { return P.f === 'joga' && (P.modo === 'todos' ? u === P.fiscal : P.time[u] === 1 - P.lado); };
  R.buzina = function (P, u, id) {
    if (!R.podeBuzinar(P, u) || id !== P.carta) return false;
    if (P.modo === 'todos') P.pts[u]++; else P.pts[1 - P.lado]++;
    anota(P, 'buzina', u); outra(P); return true;
  };
  R.fimVez = function (P) { if (P.f !== 'joga') return false; P.f = 'fimvez'; P.carta = null; P.n++; return true; };
  R.acaba = function (P) {
    P.f = 'fim'; P.n++; P.carta = null;
    if (P.modo === 'todos') { var m = -1; P.ids.forEach(function (u) { if (P.pts[u] > m) m = P.pts[u]; }); P.fim = { ganhou: P.ids.filter(function (u) { return P.pts[u] === m; }), max: m }; }
    else P.fim = { time: P.pts[0] === P.pts[1] ? -1 : P.pts[0] > P.pts[1] ? 0 : 1 };
  };
  R.placar = function (P) { return P.ids.slice().sort(function (a, b) { return P.pts[b] - P.pts[a]; }); };
  G.NAOPODE = R; if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : global);
