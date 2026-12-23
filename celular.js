(function () {
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), par = new URLSearchParams(location.search), cod = String(par.get('sala') || '').toUpperCase(), v = null, b, chave = '', troca = false, era = '', quem = false;
  if (!/^X[A-Z0-9]{4}$/.test(cod)) { location.replace('../entrar/'); return; }
  var NOMES = ['Time Azul', 'Time Laranja'], CORES = ['#2f80ed', '#ff8a1f'];
  function le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } } function vibra(x) { try { navigator.vibrate && navigator.vibrate(x); } catch (e) { } }
  b = (Sessao.temBoneco() && Sessao.boneco()) || le('np_b') || ELENCO[Math.floor(Math.random() * ELENCO.length)][0];
  var C = Rede.Celular({ view: function (x) { if (!v || x.n !== v.n) quem = false; v = x; if (troca && v.e === 'sala') return; troca = false; b = v.b; mostra(); }, rede: function (t) { if ($('rede')) $('rede').textContent = t; }, fora: function (t) { entrada(t); } });
  C.banco().then(function (db) { Sessao.segue(db, cod); }, function () { });
  function acorda() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } document.addEventListener('visibilitychange', function () { if (!document.hidden) acorda(); });
  function poe(k, h) { if (k === chave) return false; chave = k; var y = scrollY; app.innerHTML = h; scrollTo(0, y); return true; }

  function entrada(erro) {
    chave = ''; v = null; poe('entrada', '<div><form id="f"><div class="logo">' + placa() + '</div><h1>Não Pode</h1><label for="nome">Seu nome</label><input id="nome" maxlength="14" autocomplete="off" value="' + esc(Sessao.nome()) + '"><label>Seu boneco</label><div class="bon">' + ELENCO.map(function (e) { return '<button type="button" data-b="' + e[0] + '" aria-label="' + e[1] + '" aria-pressed="' + (e[0] === b) + '">' + rosto(e[0]) + '</button>'; }).join('') + '</div><div id="pe"><p class="erro" id="er" role="status">' + esc(erro || '') + '</p><button class="vai">Entrar</button></div></form></div>');
    $('f').onclick = function (e) { var x = e.target.closest('[data-b]'); if (!x) return; b = x.dataset.b; [].forEach.call(document.querySelectorAll('[data-b]'), function (y) { y.setAttribute('aria-pressed', y === x); }); };
    $('f').onsubmit = function (e) {
      e.preventDefault(); var n = Sessao.limpaNome($('nome').value), bt = document.querySelector('.vai'); if (!n) { $('er').textContent = 'Digite seu nome.'; return $('nome').focus(); } Sessao.nome(n); try { localStorage.setItem('np_b', b); Sessao.boneco(b); } catch (x) { } bt.disabled = true; $('er').textContent = ''; acorda(); troca = false;
      C.entra(cod, b, n).then(function () { Sessao.lembra(cod); }, function (x) { if ($('er')) { $('er').textContent = x.message; bt.disabled = false; } });
    };
  }
  var rede = function () { return '<p id="rede" role="status">' + esc($('rede') ? $('rede').textContent : '') + '</p>'; };
  function bt(a, txt, x) { return '<button class="leve" data-a="' + a + '"' + (x || '') + '>' + txt + '</button>'; }
  function op(k, val, txt, on) { return '<button data-a="cfg" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + on + '">' + txt + '</button>'; }
  function config() {
    var c = v.cfg, h = '<p class="rot">Como jogar</p><div class="ops tres">' + op('modo', 'sorteio', '<b>Times sorteados</b><span>2 times</span>', c.modo === 'sorteio') + op('modo', 'escolhe', '<b>Cada um escolhe</b><span>2 times</span>', c.modo === 'escolhe') + op('modo', 'todos', '<b>Sem times</b><span>todos contra todos</span>', c.modo === 'todos') + '</div>';
    h += '<p class="rot">Tempo de cada vez</p><div class="ops">' + [30, 45, 60, 90].map(function (n) { return op('tempo', n, n + ' s', c.tempo === n); }).join('') + '</div>';
    h += '<p class="rot">Quantas vezes cada um descreve</p><div class="ops">' + [1, 2, 3].map(function (n) { return op('voltas', n, n + (n > 1 ? ' vezes' : ' vez'), c.voltas === n); }).join('') + '</div>';
    h += '<p class="rot">Categorias</p><div class="cats">' + NP_CATS.map(function (x) { var on = c.cats.indexOf(x[0]) >= 0; return '<button data-a="cfg" data-k="cat" data-v="' + x[0] + '" aria-pressed="' + on + '"' + (on ? ' style="background:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<p class="rot">Robôs (para testar)</p><div class="robos"><button data-a="bot" data-v="-"' + (v.bots ? '' : ' disabled') + '>− Robô</button><span>' + v.bots + '</span><button data-a="bot" data-v="+">+ Robô</button></div>';
    return h;
  }
  function timesHtml() {
    if (v.cfg.modo === 'todos') return ''; var pode = v.adm;
    var h = '<p class="rot">Times' + (pode ? ' (toque em alguém para trocar de time)' : '') + '</p><div class="times">' + [0, 1].map(function (t) { return '<div style="background:' + CORES[t] + '"><h4>' + NOMES[t] + '</h4>' + v.lista.filter(function (x) { return (x[2] || 0) === t; }).map(function (x) { return '<button data-a="troca" data-v="' + x[0] + '"' + (pode ? '' : ' disabled') + '>' + rosto(x[3]) + esc(x[1]) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>';
    if (pode) h += bt('sorteia', 'Sortear os times de novo');
    if (v.cfg.modo === 'escolhe') h = '<p class="rot">Escolha o seu time</p><div class="escolhe">' + [0, 1].map(function (t) { return '<button data-a="time" data-v="' + t + '" style="background:' + CORES[t] + '" aria-pressed="' + ((v.t || 0) === t) + '">' + NOMES[t] + '</button>'; }).join('') + '</div>' + h;
    return h;
  }
  function mostra() {
    var jogo = v.e === 'jogo', k = v.e + (v.f || '') + (v.n || 0) + (v.papel || '');
    if (k !== era) { era = k; if (jogo && v.f === 'prepara' && v.papel === 'desc') vibra([80, 60, 80]); if (jogo && v.f === 'joga') vibra(40); if (jogo && v.f === 'fimvez') vibra(200); }
    if (!jogo) return lobby();
    if (v.papel === 'fora') return poe('fora' + v.n, '<div class="trava">' + placa() + '<h1>Você entra na próxima vez</h1>' + rede() + '<p class="q">Enquanto isso, olhe a TV.</p>' + admin() + '</div>');
    if (v.f === 'prepara') return v.papel === 'desc' ? poe('prep' + v.n, '<div class="trava">' + placa() + '<h1>Sua vez de descrever!</h1>' + rede() + '<p>' + (v.modo === 'todos' ? 'Todo mundo tenta adivinhar.' + (v.fiscal ? ' ' + esc(v.fiscal) + ' fica com a buzina.' : '') : 'O seu time adivinha. O outro time fica com a buzina.') + '</p><p class="q">Não pode falar as palavras proibidas, nem parte da palavra, nem fazer gestos ou sons. 1 pulo grátis por vez.</p><button class="vai" data-a="vai">Começar</button>' + admin() + '</div>')
      : poe('prep' + v.n + v.papel, '<div class="trava">' + placa() + '<h1>' + esc(v.desc) + ' vai descrever</h1>' + rede() + '<p>' + (v.papel === 'fiscal' ? 'Você fica com a buzina: vai ver a carta e aperta se escapar alguma palavra proibida.' : 'Você vai adivinhar! Fale o palpite em voz alta.') + '</p>' + admin() + '</div>');
    if (v.f === 'joga') return joga();
    if (v.f === 'fimvez') { var r = v.res; return poe('fv' + v.n, '<div class="trava">' + placa() + '<h1>Fim da vez de ' + esc(v.desc) + '</h1>' + rede() + '<big>' + r.ok + '</big><p>' + (r.ok === 1 ? 'acerto' : 'acertos') + (r.buzina ? ' · ' + r.buzina + (r.buzina === 1 ? ' buzina' : ' buzinas') : '') + (r.pulou ? ' · ' + r.pulou + ' pulo pago' + (r.pulou > 1 ? 's' : '') : '') + '</p><p class="q">' + pontos() + '</p>' + admin() + '</div>'); }
  }
  function pontos() { return v.modo === 'todos' ? 'Você tem ' + v.pts + (v.pts === 1 ? ' ponto.' : ' pontos.') : NOMES[0] + ' ' + v.pts[0] + ' × ' + v.pts[1] + ' ' + NOMES[1]; }
  function topo() { return '<div class="topo"><b>' + (v.modo === 'todos' ? 'Vez ' + v.k + ' de ' + v.total : pontos()) + '</b><span class="tempo" id="tempo"></span></div>'; }
  function admin() { if (!v.adm) return ''; return '<div class="adm">' + (v.f === 'joga' ? bt('encerra', 'Encerrar esta vez') : '') + bt('para', 'Parar a partida') + '</div>'; }
  function cartaHtml(c) { return '<div class="carta"><span class="selo">' + placa() + '</span><small>' + esc(c.cat) + '</small><h2>' + esc(c.w) + '</h2><ul>' + c.nao.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }
  function joga() {
    var c = v.carta, h;
    if (v.papel === 'desc') {
      if (quem && v.outros) h = '<div>' + topo() + '<h1>Quem acertou?</h1><div class="nomes">' + v.outros.map(function (o) { return '<button data-a="ok" data-q="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>' + bt('volta', 'Voltar para a carta') + '</div>';
      else h = '<div>' + topo() + cartaHtml(c) + rede() + '<div class="acoes"><button class="pul" data-a="pula">Pular<small>' + (v.pulos ? '+1 para o adversário' : '1 grátis') + '</small></button><button class="sim" data-a="' + (v.outros ? 'quem' : 'ok') + '">Acertou!</button></div><p class="dica">' + v.feitos + (v.feitos === 1 ? ' acerto' : ' acertos') + ' nesta vez</p>' + admin() + '</div>';
      return poe('desc' + v.n + quem, h) && relogio();
    }
    if (v.papel === 'fiscal') return poe('fis' + v.n, '<div>' + topo() + cartaHtml(c) + rede() + '<button class="buz" data-a="buz">BUZINA</button><p class="dica">Aperte se ' + esc(v.desc) + ' falar uma palavra proibida, parte da palavra, ou fizer gesto ou som.</p>' + admin() + '</div>') && relogio();
    poe('adv' + v.n, '<div>' + topo() + '<div class="trava" style="min-height:60vh">' + placa() + '<h1>Adivinhe!</h1><p>' + esc(v.desc) + ' está descrevendo. Fale o palpite em voz alta.</p><big>' + v.feitos + '</big><p class="q">' + (v.feitos === 1 ? 'acerto' : 'acertos') + ' nesta vez</p></div>' + admin() + '</div>'); relogio();
  }
  function lobby() {
    var q = v.e === 'fim', h = '<div><div class="eu">' + rosto(v.b) + '</div><h1>';
    if (q) h += v.modo === 'todos' ? (v.eu ? (v.ganhou.length > 1 ? 'Empate! Você está entre os vencedores' : 'Você venceu!') : v.ganhou.length === 1 ? esc(v.ganhou[0]) + ' venceu!' : 'Empate!') : v.vence < 0 ? 'Empate!' : v.vence === v.t ? 'Seu time venceu!' : NOMES[v.vence] + ' venceu!';
    else h += v.adm ? 'Você é o administrador' : 'Você entrou!';
    h += '</h1>' + rede(); if (q) h += '<p>' + (v.modo === 'todos' ? 'Você ficou em ' + v.pos + 'º lugar, com ' + v.pts + (v.pts === 1 ? ' ponto.' : ' pontos.') : pontos()) + '</p>';
    if (!q || v.adm) h += timesHtml();
    if (v.adm) h += config() + '<div id="pe"><button class="vai" data-a="comeca"' + (v.pronto ? '' : ' disabled') + '>' + (!v.pronto ? (v.cfg.modo === 'todos' ? 'Precisa de 3 pessoas' : 'Cada time precisa de 2 pessoas') : q ? 'Jogar de novo' : 'Começar com ' + v.on + ' pessoas') + '</button></div>';
    else h += '<p style="margin-top:14px">' + esc(v.quem) + ' escolhe as opções e começa a partida.</p>';
    h += (q ? '' : '<button class="leve" data-a="troca-nome">Trocar nome ou boneco</button>') + (v.adm ? bt('menu', 'Voltar ao menu na TV') : '') + '</div>';
    poe('lobby' + h, h);
  }
  function relogio() { var e = $('tempo'); if (!e || !v || !v.ate) return true; var s = Math.max(0, Math.ceil((v.ate - Date.now()) / 1000)); if (s > 600) s = 0; e.textContent = s + ' s'; e.className = 'tempo' + (s <= 10 ? ' pouco' : ''); return true; }
  setInterval(relogio, 400);
  app.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'); if (!a || a.disabled) return; var t = a.dataset.a;
    if (t === 'troca-nome') { troca = true; return entrada(); } if (t === 'quem') { quem = true; return mostra(); } if (t === 'volta') { quem = false; return mostra(); }
    if (t === 'para' && !confirm('Parar esta partida?')) return;
    if (t === 'ok' || t === 'pula' || t === 'buz') { if (!v.carta) return; a.disabled = true; vibra(t === 'buz' ? 120 : 25); quem = false; return C.pede({ a: t, c: v.carta.id, q: a.dataset.q || '' }); }
    C.pede({ a: t, k: a.dataset.k, v: a.dataset.v });
  });
  addEventListener('contextmenu', function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
  window.__npc = { v: function () { return v; } }; entrada(); if (Sessao.conhece(cod)) document.querySelector('.vai').click();
})();
