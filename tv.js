(function () {
  var R = NAOPODE, $ = function (i) { return document.getElementById(i); }, VEL = window.__veloz || 1, CH = 'np_tv', VERSAO = '1';
  var TODAS = NP_CATS.map(function (c) { return c[0]; }), NOMES_BOT = ['Robô Zé', 'Robô Bia', 'Robô Tião', 'Robô Lia', 'Robô Nino', 'Robô Cris', 'Robô Duda', 'Robô Gil'];
  var E = { et: 'sala', cfg: { modo: 'sorteio', tempo: 60, voltas: 2, cats: TODAS.slice() }, js: [], times: {}, P: null, ate: 0, em: 0 };      // js = { u, b, nm, on, joga, bot, w }
  var desde = Date.now(), some = {}, saindo = false, T, tic = -1, botT = 0, buzT = 0;
  function guarda() { E.em = Date.now(); E.cod = T.cod; try { sessionStorage.setItem(CH, JSON.stringify(E)); } catch (e) { } }
  function acha(u) { return E.js.filter(function (j) { return j.u === u; })[0]; }
  function nome(u) { var j = acha(u); return j ? j.nm : '?'; }
  function ativos() { return E.js.filter(function (j) { return j.on; }); }
  function bots() { return E.js.filter(function (j) { return j.bot; }); }
  function adm() { return ativos().filter(function (j) { return !j.bot; })[0] || null; }
  function pres() { return ativos().map(function (j) { return j.u; }); }
  function dt() { return (Date.now() - desde) * VEL; }
  function times() { return E.cfg.modo !== 'todos'; }
  function ladoDe(u) { return E.P ? E.P.time[u] : E.times[u]; }
  function menor() { var a = 0, b = 0; ativos().forEach(function (j) { if (E.times[j.u] === 1) b++; else if (E.times[j.u] === 0) a++; }); return a <= b ? 0 : 1; }
  function pronto() { var n = ativos().length; if (!times()) return n >= R.MIN; var c = [0, 0]; ativos().forEach(function (j) { c[E.times[j.u] || 0]++; }); return c[0] >= 2 && c[1] >= 2; }
  function vistas() { var v = null; try { v = JSON.parse(localStorage.getItem('np_vistas')); } catch (e) { } return v && v.cod === Sessao.curto(T.cod) ? v.ids : []; }       // cartas já usadas nesta sessão (mesmo código da TV)
  function marcaVistas() { var P = E.P; if (!P || !T.cod) return; var l = vistas(), m = false; P.hist.forEach(function (h) { if (l.indexOf(h.id) < 0) { l.push(h.id); m = true; } }); if (m) try { localStorage.setItem('np_vistas', JSON.stringify({ cod: Sessao.curto(T.cod), ids: l.slice(-3000) })); } catch (e) { } }

  // ---------- o que cada celular vê (a carta só vai para quem descreve e para quem fiscaliza)
  function visao(j) {
    var P = E.P, a = adm() === j, v = { req: j.req, e: E.et, adm: a ? 1 : 0, on: ativos().length, quem: adm() ? adm().nm : '', b: j.b, cfg: E.cfg, bots: bots().length, pronto: pronto() ? 1 : 0 };
    if (E.et === 'sala' || !P) { v.t = E.times[j.u]; v.lista = E.js.map(function (x) { return [x.u, x.nm, E.times[x.u], x.b]; }); return v; }
    v.joga = P.ids.indexOf(j.u) >= 0 ? 1 : 0; v.f = P.f; v.n = P.n; v.k = P.k; v.total = P.total; v.modo = P.modo; v.t = P.time[j.u];
    v.pts = P.modo === 'todos' ? P.pts[j.u] || 0 : P.pts; v.desc = nome(P.desc); v.lado = P.lado;
    if (E.et === 'fim') { if (P.modo === 'todos') { v.ganhou = P.fim.ganhou.map(nome); v.eu = P.fim.ganhou.indexOf(j.u) >= 0 ? 1 : 0; v.pos = R.placar(P).indexOf(j.u) + 1; } else v.vence = P.fim.time; return v; }
    v.papel = !v.joga ? 'fora' : P.desc === j.u ? 'desc' : P.modo === 'todos' ? (P.fiscal === j.u ? 'fiscal' : 'adivinha') : P.time[j.u] === P.lado ? 'adivinha' : 'fiscal';
    v.fiscal = P.fiscal ? nome(P.fiscal) : '';
    if (P.f === 'joga') { v.ate = E.ate; if (v.papel === 'desc' || v.papel === 'fiscal') { var c = R.carta(P.carta); v.carta = { id: c.id, w: c.w, nao: c.nao, cat: catDe(c.c)[1] }; } if (v.papel === 'desc') { v.pulos = P.pulos; if (P.modo === 'todos') v.outros = P.ids.filter(function (u) { return u !== j.u; }).map(function (u) { return [u, nome(u)]; }); } v.feitos = P.log.filter(function (l) { return l.r === 'ok'; }).length; }
    if (P.f === 'fimvez') v.res = res(P);
    return v;
  }
  function res(P) { var c = { ok: 0, buzina: 0, pulou: 0, gratis: 0 }; P.log.forEach(function (l) { c[l.r]++; }); return c; }
  function manda() { E.js.forEach(function (j) { if (j.on && !j.bot) T.envia(j.u, visao(j)); }); }
  function mudou() { if (E.P && E.P.f === 'fim' && E.et === 'jogo') { E.et = 'fim'; var P = E.P; if (P.modo === 'todos') P.fim.ganhou.forEach(function (u) { var g = acha(u); if (g) g.w++; }); SOM.sfx('fim'); } marcaVistas(); guarda(); desenha(); manda(); }

  // ---------- entrar, sair e times
  function ordena() { E.js.sort(function (a, c) { return (a.bot ? 1000 + a.k : Sessao.ordem(a.u)) - (c.bot ? 1000 + c.k : Sessao.ordem(c.u)); }); }
  function livreB(oc, quer) { var bo = ELENCO.map(function (x) { return x[0]; }), livre = function (x) { return !oc.some(function (o) { return o.b === x; }); }; return livre(quer) && bo.indexOf(quer) >= 0 ? quer : bo.filter(livre)[0] || bo[0]; }
  function entra(u, b) {
    var j = acha(u), nm = Sessao.limpaNome(b.nm) || 'Jogador', oc = E.js.filter(function (x) { return x.u !== u; }), erro = '';
    if (!j && E.js.length >= R.MAX) erro = 'A sala já tem ' + R.MAX + ' pessoas.'; else if (oc.some(function (x) { return x.nm.toLowerCase() === nm.toLowerCase(); })) erro = 'Já tem alguém com o nome ' + nm + '. Escolha outro.';
    if (erro) return T.envia(u, { req: b.req, erro: erro }, true);
    if (!j) { j = { u: u, w: 0, joga: false }; E.js.push(j); } j.b = livreB(oc, b.b); j.nm = nm; j.req = b.req; j.on = true; clearTimeout(some[u]); Sessao.ordem(u); ordena();
    if (E.times[u] == null) E.times[u] = menor(); mudou();
  }
  function poeBot() { if (E.js.length >= R.MAX) return; var k = 1; while (acha('robo' + k)) k++; var u = 'robo' + k; E.js.push({ u: u, k: k, bot: true, on: true, joga: false, w: 0, nm: NOMES_BOT[(k - 1) % NOMES_BOT.length], b: livreB(E.js, ['bip', 'zuzu', 'capi', 'coruja'][k % 4]) }); E.times[u] = menor(); ordena(); }
  function tiraBot() { var b = bots().pop(); if (b) { E.js.splice(E.js.indexOf(b), 1); delete E.times[b.u]; } }
  function presenca(u, sim) { var j = acha(u); if (!j || j.bot) return; clearTimeout(some[u]); if (sim) { j.on = true; return; } some[u] = setTimeout(function () { j.on = false; if (E.et !== 'jogo') { E.js = E.js.filter(function (x) { return x.on; }); delete E.times[u]; } mudou(); }, 4000); }
  function sala() { E.js = ativos(); E.js.forEach(function (j) { j.joga = false; }); E.et = 'sala'; E.P = null; }
  function sorteia() { var t = R.sorteia(ativos().map(function (j) { return j.u; })); E.times = t; }
  function comeca() {
    E.js = ativos(); if (!pronto()) return; E.js.forEach(function (j) { j.joga = true; });
    E.P = R.nova(E.js.map(function (j) { return j.u; }), { modo: E.cfg.modo, tempo: E.cfg.tempo, voltas: E.cfg.voltas, cats: E.cfg.cats, fora: vistas(), time: E.times }); E.et = 'jogo'; proxima();
  }
  function proxima() {        // quem chegou no meio entra agora, no time com menos gente
    var P = E.P; ativos().forEach(function (j) { if (!j.joga) { R.poe(P, j.u); E.times[j.u] = P.time[j.u]; j.joga = true; } });
    R.proxima(P, pres()); desde = Date.now(); tic = -1; if (P.f === 'prepara') SOM.sfx('vez');
  }
  function comecaVez() { if (!R.comeca(E.P)) return; E.ate = Date.now() + E.P.tempo * 1000 / VEL; desde = Date.now(); botT = Date.now() + (4000 + Math.random() * 5000) / VEL; }
  function menu() { if (saindo) return; saindo = true; try { sessionStorage.removeItem(CH); } catch (e) { } T.fecha().then(function () { location.href = '../'; }); }
  function buzinou(u) { buzT = Date.now(); SOM.sfx('buzina'); $('bz').textContent = nome(u) + ' apertou a buzina. A carta foi perdida.'; $('buzina').hidden = false; setTimeout(function () { if (Date.now() - buzT >= 1500) $('buzina').hidden = true; }, 1600); }

  // ---------- mensagens dos celulares
  function msg(u, b) {
    if (b.a === 'entra') return entra(u, b); var j = acha(u), P = E.P, a = j && adm() === j, jogo = E.et === 'jogo', eu = jogo && P.desc === u; if (!j) return;
    if (b.a === 'vai') { if (!eu || P.f !== 'prepara') return; comecaVez(); }
    else if (b.a === 'ok') { if (!eu || b.c !== P.carta || !R.acerta(P, b.q)) return; SOM.sfx('ok'); }
    else if (b.a === 'pula') { if (!eu || b.c !== P.carta || !R.pula(P)) return; SOM.sfx('pula'); }
    else if (b.a === 'buz') { if (!jogo || !R.buzina(P, u, b.c)) return; buzinou(u); }
    else if (b.a === 'time' && !jogo && E.cfg.modo === 'escolhe') { E.times[u] = b.v === '1' ? 1 : 0; if (E.et === 'fim') sala(); }
    else if (!a) return;
    else if (b.a === 'comeca' && !jogo) comeca();
    else if (b.a === 'cfg' && !jogo) { var c = E.cfg; if (b.k === 'tempo' && R.TEMPOS.indexOf(+b.v) >= 0) c.tempo = +b.v; else if (b.k === 'voltas' && R.VOLTAS.indexOf(+b.v) >= 0) c.voltas = +b.v; else if (b.k === 'modo' && ['sorteio', 'escolhe', 'todos'].indexOf(b.v) >= 0) { c.modo = b.v; if (b.v === 'sorteio') sorteia(); } else if (b.k === 'cat' && TODAS.indexOf(b.v) >= 0) { var i = c.cats.indexOf(b.v); if (i >= 0) { if (c.cats.length > 1) c.cats.splice(i, 1); } else c.cats.push(b.v); } else return; if (E.et === 'fim') sala(); }
    else if (b.a === 'sorteia' && !jogo) { sorteia(); if (E.et === 'fim') sala(); }
    else if (b.a === 'troca' && !jogo && acha(b.v)) { E.times[b.v] = E.times[b.v] === 1 ? 0 : 1; if (E.et === 'fim') sala(); }
    else if (b.a === 'bot' && !jogo) { if (b.v === '+') poeBot(); else tiraBot(); if (E.et === 'fim') sala(); }
    else if (b.a === 'encerra' && jogo && P.f === 'joga') { R.fimVez(P); desde = Date.now(); }
    else if (b.a === 'para') sala();
    else if (b.a === 'menu') return menu(); else return;
    mudou();
  }

  // ---------- o relógio da partida
  setInterval(function () {
    if (!T.cod || E.et !== 'jogo') return; var P = E.P, d = dt(), v = acha(P.desc);
    if (P.f === 'prepara') { if ((v && v.bot && d > 2500) || d > 30000) { comecaVez(); mudou(); } else if ((!v || !v.on) && d > 3000) { proxima(); mudou(); } return; }
    if (P.f === 'joga') {
      var resta = E.ate - Date.now(), s = Math.ceil(resta / 1000 * VEL); if (s <= 5 && s > 0 && s !== tic) { tic = s; SOM.sfx('tic'); } relogio(resta);
      if (resta <= 0) { R.fimVez(P); SOM.sfx('acabou'); desde = Date.now(); return mudou(); }
      if (v && v.bot && Date.now() > botT) { botT = Date.now() + (3500 + Math.random() * 5000) / VEL; if (Math.random() < .8) R.acerta(P, P.modo === 'todos' ? P.ids.filter(function (u) { return u !== P.desc; })[Math.floor(Math.random() * (P.ids.length - 1))] : null) && SOM.sfx('ok'); else R.pula(P) && SOM.sfx('pula'); mudou(); }
      return;
    }
    if (P.f === 'fimvez' && d > 6500) { proxima(); mudou(); }
  }, 200);
  function relogio(resta) { var tot = E.P.tempo * 1000 / VEL, k = Math.max(0, Math.min(1, resta / tot)), s = Math.max(0, Math.ceil(resta / 1000 * VEL)); $('arco').style.strokeDashoffset = (276.5 * (1 - k)).toFixed(1); $('seg').textContent = s; $('relogio').className = s <= 10 ? 'pouco' : ''; }

  // ---------- desenho
  function gente(l, extra) { return '<div class="gente">' + l.map(function (j) { return '<div>' + rosto(j.b) + '<span>' + esc(j.nm) + (extra ? extra(j) : '') + '</span></div>'; }).join('') + '</div>'; }
  function desenha() {
    var P = E.P, a = adm();
    $('entra').hidden = E.et !== 'sala'; $('jogo').hidden = E.et !== 'jogo'; $('fim').hidden = E.et !== 'fim'; $('menu').hidden = E.et === 'jogo';
    if (E.et === 'sala') {
      var c = E.cfg; $('txt').textContent = !ativos().length ? 'Aponte a câmera do celular para o código.' : !pronto() ? (times() ? 'Cada time precisa de pelo menos 2 pessoas.' : 'Precisa de pelo menos ' + R.MIN + ' pessoas.') : a ? a.nm + ' começa pelo celular.' : 'Pronto para começar.';
      $('conf').textContent = (c.modo === 'todos' ? 'Todos contra todos' : c.modo === 'escolhe' ? '2 times, cada um escolhe o seu' : '2 times sorteados') + ' · ' + c.tempo + ' s por vez · cada um descreve ' + c.voltas + (c.voltas > 1 ? ' vezes' : ' vez') + ' · 1 pulo grátis por vez';
      var w = function (j) { return j.w ? ' <small>' + j.w + (j.w > 1 ? ' vitórias' : ' vitória') + '</small>' : ''; };
      $('turma').innerHTML = times() ? '<div class="times">' + [0, 1].map(function (t) { return '<div class="tm" style="background:' + R.CORES[t] + '"><h4>' + R.NOMES[t] + '</h4>' + gente(E.js.filter(function (j) { return (E.times[j.u] || 0) === t; })) + '</div>'; }).join('') + '</div>' : gente(E.js, w);
      return;
    }
    if (E.et === 'fim') return fim();
    var desc = acha(P.desc) || {}, para = P.modo === 'todos' ? 'descreve para todo mundo' : 'descreve para o ' + R.NOMES[P.lado], fisc = P.modo === 'todos' ? (P.fiscal ? nome(P.fiscal) + ' está de fiscal da buzina.' : '') : 'O ' + R.NOMES[1 - P.lado] + ' fica de olho na buzina.';
    $('vol').textContent = 'Vez ' + P.k + ' de ' + P.total;
    $('q1').textContent = P.f === 'prepara' ? 'Prepare-se' : P.f === 'joga' ? 'Valendo!' : 'Fim da vez';
    $('q2').textContent = desc.nm || ''; $('q2').style.color = P.modo === 'todos' ? '' : R.CORES[P.lado];
    $('q3').textContent = P.f === 'prepara' ? para + '. ' + fisc + ' Quando estiver pronto, aperte Começar no celular.' : P.f === 'joga' ? para + '. ' + fisc : resumo(P);
    $('relogio').hidden = P.f !== 'joga'; if (P.f === 'joga') relogio(E.ate - Date.now());
    var f = P.log.map(function (l) { var c = R.carta(l.id); return '<span class="' + l.r + '"><i>' + ({ ok: '✓', buzina: '✗', pulou: '↷', gratis: '↷' })[l.r] + '</i>' + esc(c ? c.w : '') + (l.r === 'ok' && P.modo === 'todos' && l.quem ? ' · ' + esc(nome(l.quem)) : '') + '</span>'; }).join('');
    if ($('feed').innerHTML !== f) $('feed').innerHTML = f; $('feed').className = P.f === 'fimvez' ? 'grande' : '';
    placar();
  }
  function resumo(P) { var r = res(P), t = r.ok + (r.ok === 1 ? ' acerto' : ' acertos'); if (r.buzina) t += ', ' + r.buzina + (r.buzina === 1 ? ' buzina' : ' buzinas'); if (r.pulou) t += ', ' + r.pulou + (r.pulou === 1 ? ' pulo pago' : ' pulos pagos'); return t + '.'; }
  function placar() {
    var P = E.P, h;
    if (P.modo !== 'todos') h = [0, 1].map(function (t) { return '<div class="tp' + (P.lado === t && P.f !== 'fimvez' ? ' vez' : '') + '" style="background:' + R.CORES[t] + '"><h3>' + R.NOMES[t] + '<b>' + P.pts[t] + '</b></h3><ul>' + R.lado(P, t).map(function (u) { var j = acha(u) || {}; return '<li class="' + (u === P.desc ? 'd ' : '') + (j.on ? '' : 'off') + '">' + rosto(j.b) + esc(j.nm) + (u === P.desc ? ' · descrevendo' : '') + '</li>'; }).join('') + '</ul></div>'; }).join('');
    else h = '<div class="lista"><h3>Placar</h3><ol>' + R.placar(P).map(function (u) { var j = acha(u) || {}; return '<li class="' + (u === P.desc ? 'd ' : u === P.fiscal ? 'f ' : '') + (j.on ? '' : 'off') + '">' + rosto(j.b) + '<span>' + esc(j.nm) + (u === P.desc ? ' <small>descreve</small>' : u === P.fiscal ? ' <small>buzina</small>' : '') + '</span><b>' + P.pts[u] + '</b></li>'; }).join('') + '</ol></div>';
    if ($('placar').innerHTML !== h) $('placar').innerHTML = h;
  }
  function fim() {
    var P = E.P, a = adm(), h;
    if (P.modo === 'todos') { var g = P.fim.ganhou; h = '<div><h2>' + (g.length === 1 ? esc(nome(g[0])) + ' venceu!' : 'Empate!') + '</h2><div class="ven">' + g.map(function (u) { return '<div>' + rosto((acha(u) || {}).b) + esc(nome(u)) + '</div>'; }).join('') + '</div><p>Com ' + P.fim.max + (P.fim.max === 1 ? ' ponto.' : ' pontos.') + '</p><ol>' + R.placar(P).map(function (u, i) { return '<li>' + (i + 1) + '. ' + rosto((acha(u) || {}).b) + esc(nome(u)) + ' · ' + P.pts[u] + '</li>'; }).join('') + '</ol>'; }
    else { var t = P.fim.time; h = '<div><h2>' + (t < 0 ? 'Empate!' : R.NOMES[t] + ' venceu!') + '</h2><div class="pl">' + [0, 1].map(function (x) { return '<div style="background:' + R.CORES[x] + '">' + R.NOMES[x] + '<b>' + P.pts[x] + '</b></div>'; }).join('') + '</div>' + (t >= 0 ? '<div class="ven">' + R.lado(P, t).map(function (u) { return '<div>' + rosto((acha(u) || {}).b) + esc(nome(u)) + '</div>'; }).join('') + '</div>' : ''); }
    h += '<p class="k">' + esc(a ? a.nm + ' escolhe no celular se tem outra partida.' : '') + '</p></div>'; if ($('fim').innerHTML !== h) $('fim').innerHTML = h;
  }
  $('logo').innerHTML = placa();

  T = Rede.TV({ msg: msg, presenca: presenca, sala: function (c) {
    var v = null, s = Sessao.curto(c), u = new URL('celular.html?sala=' + c, location.href).href, q = qrcode(0, 'M'); q.addData(u); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace(/black/g, '#22161c'); $('cod').textContent = $('cod2').textContent = s;
    try { v = JSON.parse(sessionStorage.getItem(CH)); } catch (e) { } if (v && v.cod === c && Date.now() - v.em < 2 * 3600e3) { E = v; E.js.forEach(function (j) { if (!j.bot) presenca(j.u, false); }); if (E.et === 'jogo') { if (E.P.f === 'joga') { R.fimVez(E.P); } desde = Date.now(); } }
    window.__joinURL = u; mudou();
  } });
  function confere() { var x = new XMLHttpRequest(); x.open('GET', 'versao.txt?' + Date.now()); x.onload = function () { var n = x.responseText.trim(); if (x.status !== 200 || !/^\d+$/.test(n) || +n <= +VERSAO || E.et !== 'sala' || new URLSearchParams(location.search).get('v') === n) return; location.replace('?v=' + n); }; x.send(); } confere(); setInterval(function () { if (E.et === 'sala') confere(); }, 60000);
  (function () {       // tela cheia: clique, tecla F ou seta do controle até o botão e OK
    var d = document, r, pede, sai; try { if (window.top !== window && window.top.document) d = window.top.document; } catch (e) { }
    r = d.documentElement; var b = $('cheia'); pede = r.requestFullscreen || r.webkitRequestFullscreen; sai = d.exitFullscreen || d.webkitExitFullscreen; if (!pede || !sai) return; b.hidden = false;
    function ta() { return d.fullscreenElement || d.webkitFullscreenElement; } function troca() { try { var p = ta() ? sai.call(d) : pede.call(r); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
    function muda() { var x = !!ta(); b.className = x ? 'on' : ''; b.title = x ? 'Sair da tela cheia' : 'Tela cheia'; b.setAttribute('aria-label', b.title); }
    b.onclick = function () { troca(); b.blur(); if (!$('menu').hidden) $('menu').focus(); }; ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { d.addEventListener(n, muda); addEventListener('pagehide', function () { d.removeEventListener(n, muda); }); }); muda();
    addEventListener('keydown', function (e) { if (e.key === 'f' || e.key === 'F') return e.ctrlKey || e.metaKey || e.altKey ? 0 : troca(); if (!/^Arrow/.test(e.key)) return; e.preventDefault(); if (document.activeElement === b) { b.blur(); if (!$('menu').hidden) $('menu').focus(); } else b.focus(); });
  })();
  window.__np = { E: function () { return E; }, T: T, muda: mudou }; $('menu').onclick = menu; $('menu').focus(); desenha();
  T.abre().catch(function (e) { $('txt').textContent = 'Não consegui abrir a sala. Confira a internet e recarregue a página.'; console.warn(e); });
})();
