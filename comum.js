// pedacinhos usados na TV e no celular
(function (G) {
  G.rosto = function (b) { var i = ELENCO.map(function (x) { return x[0]; }).indexOf(b); if (i < 0) i = 0; return '<i class="rosto" style="background-position:' + (Math.max(0, i) * 100 / (ELENCO.length - 1)).toFixed(3) + '% 0"></i>'; };
  G.esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  // placa de proibido: círculo vermelho com a faixa
  G.placa = function (cl) { return '<svg class="' + (cl || 'placa') + '" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="#fff" stroke="#e5383b" stroke-width="12"/><path d="M22 78 78 22" stroke="#e5383b" stroke-width="12"/></svg>'; };
  G.catDe = function (id) { return (G.NP_CATS || []).filter(function (c) { return c[0] === id; })[0] || ['?', '', '#64748b']; };
})(window);
