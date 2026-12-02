/* Painel dos consumidores | OBVA-Capanema. Lê dados.js (só o público "consumidor").
   Visões: Geral (soma dos segmentos com dados) e um painel por segmento. Sem bibliotecas, sem rede. */
(function () {
  'use strict';
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = DADOS.segmentos, DB = DADOS.dados;
  var NIV = ['Muito insatisfeito', 'Insatisfeito', 'Neutro', 'Satisfeito', 'Muito satisfeito'];
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- ícones (traçado simples, genéricos) ---------- */
  var IC = {
    person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7',
    store: 'M3 9l1.5-5h15L21 9a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 12v9h14v-9M10 21v-5h4v5',
    card: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20M6 15h4',
    cash: 'M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    pix: 'M12 3l9 9-9 9-9-9zM8 12l4-4 4 4-4 4z',
    chat: 'M4 5h16v11H9l-5 4z',
    mega: 'M3 11v3h4l8 4V7L7 11zM18 9a4 4 0 0 1 0 6',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    house: 'M3 11l9-8 9 8M5 10v10h14V10',
    up: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
    smile: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14c1 1.5 2.3 2 4 2s3-.5 4-2M9 9.5h.01M15 9.5h.01',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    radio: 'M4 9h16v11H4zM8 9l8-5M8 14.5h.01M12 14.5h8',
    paper: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5',
    play: 'M5 4l15 8-15 8z',
    wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16 14h.01'
  };
  function icon(name, size) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size || 20); s.setAttribute('height', size || 20);
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(NS, 'path'); p.setAttribute('d', IC[name] || IC.tag); s.appendChild(p); return s;
  }
  function iconPay(l) { l = l.toLowerCase(); if (l.indexOf('pix') > -1) return 'pix'; if (l.indexOf('dinheiro') > -1) return 'cash'; if (l.indexOf('crediário') > -1 || l.indexOf('caderneta') > -1) return 'wallet'; return 'card'; }
  function iconCanal(l) {
    l = l.toLowerCase();
    if (/instagram|facebook|tiktok|rede/.test(l)) return 'mega'; if (l.indexOf('whatsapp') > -1) return 'chat'; if (l.indexOf('boca') > -1 || l.indexOf('indica') > -1) return 'smile';
    if (l.indexOf('físico') > -1 || l.indexOf('loja') > -1) return 'store'; if (l.indexOf('site') > -1) return 'globe'; if (l.indexOf('rádio') > -1) return 'radio'; if (l.indexOf('panfleto') > -1 || l.indexOf('faixa') > -1) return 'paper'; return 'tag';
  }
  var KPI = {
    fisicas: { ic: 'store', t: 'compram nas lojas físicas de Capanema', tone: 'ok' },
    preco: { ic: 'tag', t: 'dizem que o preço é o que mais pesa na escolha da loja', tone: 'warn' },
    credito: { ic: 'card', t: 'já deixaram de comprar ou adiaram por falta de parcelamento ou crédito', tone: 'bad' },
    reforma: { ic: 'house', t: 'pretendem reformar ou construir nos próximos 12 meses', tone: 'ok' },
    subiram: { ic: 'up', t: 'sentiram os preços subirem nos últimos 6 meses', tone: 'bad' }
  };
  var ORD = ['preco', 'credito', 'fisicas', 'subiram', 'reforma'];

  /* ---------- dados ---------- */
  function ok(id) { return !!(DB[id] && DB[id].consumidor && DB[id].consumidor.n > 0); }
  function soma(listas, sort) {
    var m = {}, o = [];
    listas.forEach(function (l) { l.forEach(function (x) { if (!(x[0] in m)) { m[x[0]] = 0; o.push(x[0]); } m[x[0]] += x[1]; }); });
    var r = o.map(function (k) { return [k, m[k]]; }); if (sort) r.sort(function (a, b) { return b[1] - a[1]; }); return r;
  }
  function juntar(ids) {
    var out = { n: 0, k: {}, g: {}, gb: {}, ids: ids }, parts = ids.map(function (i) { return DB[i].consumidor; });
    parts.forEach(function (d) {
      out.n += d.n;
      Object.keys(d.k || {}).forEach(function (k) { if (!out.k[k]) out.k[k] = [0, 0]; out.k[k][0] += d.k[k][0]; out.k[k][1] += d.k[k][1]; });
    });
    ['pagto', 'canais', 'gasto', 'origem', 'faixa', 'renda', 'compra', 'itens', 'decisao', 'impacto', 'precos'].forEach(function (c) {
      var ls = [], b = 0; parts.forEach(function (d) { if (d.g && d.g[c]) { ls.push(d.g[c]); b += d.n; } });
      /* escalas ordenadas (faixa, renda, impacto, precos, gasto) mantêm a ordem do dados.js */
      /* itens variam por segmento e faixas de gasto só somam se forem iguais */
      if (c === 'itens' && ls.length > 1) { out.itensVarios = true; return; }
      if (c === 'gasto' && ls.length > 1 && ls.some(function (l) { return l.map(function (x) { return x[0]; }).join('|') !== ls[0].map(function (x) { return x[0]; }).join('|'); })) return;
      if (ls.length) { out.g[c] = soma(ls, ['gasto', 'faixa', 'renda', 'impacto', 'precos'].indexOf(c) < 0); out.gb[c] = b; }
    });
    var av = {}, ao = [], si = {}, so = [], cinco = true;
    parts.forEach(function (d) {
      if (d.g && d.g.aval) d.g.aval.forEach(function (r) {
        if (!av[r[0]]) { av[r[0]] = [0, 0, 0, 0, 0]; ao.push(r[0]); }
        r[1].forEach(function (x, i) { av[r[0]][i] += x; });
        var t = r[1].reduce(function (s, x) { return s + x; }, 0);
        if (!si[r[0]]) { si[r[0]] = [0, 0, 0]; so.push(r[0]); }
        si[r[0]][0] += r[1][3] + r[1][4]; si[r[0]][1] += r[1][0] + r[1][1]; si[r[0]][2] += t;
      });
      else if (d.g && d.g.avalSI) { cinco = false; d.g.avalSI.forEach(function (r) {
        if (!si[r[0]]) { si[r[0]] = [0, 0, 0]; so.push(r[0]); }
        si[r[0]][0] += r[1]; si[r[0]][1] += r[2]; si[r[0]][2] += d.n;
      }); }
    });
    if (so.length) out.si = so.map(function (k) { return [k, si[k]]; });
    if (ao.length && cinco) out.g.aval = ao.map(function (k) { return [k, av[k]]; });
    if (ids.length === 1) { out.perfil = parts[0].perfil; out.notas = parts[0].notas; }
    return out;
  }
  function obter(view) {
    if (view === 'geral') { var ids = S.filter(function (s) { return ok(s.id); }).map(function (s) { return s.id; }); return ids.length ? juntar(ids) : null; }
    return ok(+view) ? juntar([+view]) : null;
  }

  /* ---------- utilidades ---------- */
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function pct(v, b) { return b ? Math.round(v / b * 100) : 0; }
  function count(node, to, suffix) {
    suffix = suffix || '%';
    if (calm) { node.textContent = to + suffix; return; }
    var t0 = null, dur = 900;
    function f(ts) { if (t0 === null) t0 = ts; var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); node.textContent = Math.round(to * e) + suffix; if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }
  function ring(p, name, size) {
    var w = el('div', 'cp-ring'); w.style.width = size + 'px'; w.style.height = size + 'px';
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('aria-hidden', 'true');
    var C = 2 * Math.PI * 40;
    var bg = document.createElementNS(NS, 'circle'); bg.setAttribute('class', 'cp-ring-bg'); bg.setAttribute('cx', 50); bg.setAttribute('cy', 50); bg.setAttribute('r', 40);
    var v = document.createElementNS(NS, 'circle'); v.setAttribute('class', 'cp-ring-v'); v.setAttribute('cx', 50); v.setAttribute('cy', 50); v.setAttribute('r', 40);
    v.setAttribute('transform', 'rotate(-90 50 50)'); v.setAttribute('stroke-dasharray', (calm ? C * p / 100 : 0) + ' ' + C);
    s.appendChild(bg); s.appendChild(v); w.appendChild(s);
    var mid = el('div', 'cp-ring-mid'); mid.appendChild(icon(name, 18)); var n = el('b', null, calm ? p + '%' : '0%'); mid.appendChild(n); w.appendChild(mid);
    if (!calm) requestAnimationFrame(function () { requestAnimationFrame(function () { v.setAttribute('stroke-dasharray', (C * p / 100) + ' ' + C); count(n, p); }); });
    return w;
  }
  function sec(title, sub) { var s = el('section', 'cp-sec'); s.appendChild(el('h2', null, title)); if (sub) s.appendChild(el('p', 'cp-sub', sub)); return s; }
  function card(title, sub, cls) { var c = el('article', 'card d-card' + (cls ? ' ' + cls : '')); c.appendChild(el('h3', null, title)); if (sub) c.appendChild(el('p', 'd-sub', sub)); return c; }

  /* ---------- blocos ---------- */
  function resumo(d, view) {
    var box = el('div', 'cp-chips');
    var seg = view === 'geral' ? d.ids.length + (d.ids.length === 1 ? ' segmento' : ' segmentos') : S.filter(function (s) { return s.id === +view; })[0].nome;
    [[d.n + ' consumidores respondentes', 'person'], [seg, 'store']].concat(d.perfil ? [[d.perfil, 'smile']] : []).forEach(function (x) {
      var c = el('span', 'cp-chip'); c.appendChild(icon(x[1], 16)); c.appendChild(document.createTextNode(' ' + x[0])); box.appendChild(c);
    });
    return box;
  }
  function conversa(d) {
    var s = sec('O que os consumidores dizem', 'Cada círculo mostra quantos, em cada 100 consumidores, deram essa resposta.');
    var box = el('div', 'cp-talk'), i = 0;
    ORD.forEach(function (k) {
      if (!d.k[k] || !d.k[k][1] || d.k[k][1] < d.n || !KPI[k]) return;
      var p = pct(d.k[k][0], d.k[k][1]), side = i % 2 ? 'r' : 'l', K = KPI[k];
      var row = el('div', 'cp-say ' + side + ' ' + K.tone + ' reveal');
      var av = el('div', 'cp-av'); av.appendChild(icon('person', 26));
      var b = el('div', 'cp-bub'); b.appendChild(ring(p, K.ic, 88));
      var t = el('div', 'cp-bub-t'); t.appendChild(el('span', 'cp-who', 'Consumidor' + (i === 0 ? ' · ' + d.n + ' respostas' : '')));
      t.appendChild(el('p', null, d.k[k][0] + ' de ' + d.k[k][1] + ' ' + K.t + '.')); b.appendChild(t);
      row.appendChild(av); row.appendChild(b); box.appendChild(row); i++;
    });
    s.appendChild(box); return s;
  }
  function pagamento(items, base) {
    var c = card('Como o consumidor paga', 'Cada pessoa pode marcar mais de uma forma. Quanto maior o círculo, mais gente usa.');
    var row = el('div', 'cp-bubbles'), max = items[0][1];
    items.slice(0, 5).forEach(function (it, i) {
      var p = pct(it[1], base), size = 56 + Math.round(it[1] / max * 56);
      var w = el('div', 'cp-pay'), b = el('div', 'cp-pay-b' + (i < 2 ? ' top' : ''));
      b.style.width = size + 'px'; b.style.height = size + 'px'; b.appendChild(icon(iconPay(it[0]), 22)); b.appendChild(el('b', null, p + '%'));
      b.setAttribute('title', it[0] + ': ' + it[1] + ' de ' + base + ' pessoas');
      w.appendChild(b); w.appendChild(el('span', null, it[0])); row.appendChild(w);
    });
    c.appendChild(row); return c;
  }
  function canais(items, base) {
    var c = card('Onde descobre ofertas', 'Canais mais citados pelos consumidores.'), max = items[0][1];
    items.forEach(function (it) {
      var r = el('div', 'cp-ch'), ib = el('span', 'cp-ch-i'); ib.appendChild(icon(iconCanal(it[0]), 18));
      var m = el('div', 'cp-ch-m'), h = el('div', 'cp-ch-h'); h.appendChild(el('span', null, it[0])); h.appendChild(el('b', null, pct(it[1], base) + '%'));
      var tr = el('div', 'cp-tr'), f = el('i'); tr.appendChild(f); m.appendChild(h); m.appendChild(tr); r.appendChild(ib); r.appendChild(m); c.appendChild(r);
      var w = it[1] / base * 100; if (calm) f.style.width = w + '%'; else requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = w + '%'; }); });
    });
    return c;
  }
  function colunas(title, sub, items, base, cfg) {
    cfg = cfg || {};
    var c = card(title, sub, 'cp-gasto'), neutro = cfg.neutro || /^$/, top = -1;
    var max = Math.max.apply(null, items.map(function (x) { return x[1]; }));
    items.forEach(function (x, i) { if (!neutro.test(x[0]) && (top < 0 || x[1] > items[top][1])) top = i; });
    var chart = el('div', 'cp-cols'); chart.setAttribute('role', 'list');
    items.forEach(function (it, i) {
      var p = pct(it[1], base), tone = cfg.tons ? cfg.tons[i] : '';
      var col = el('div', 'cp-col' + (neutro.test(it[0]) ? ' none' : '') + (!cfg.tons && i === top ? ' top' : '') + (tone ? ' ' + tone : ''));
      col.setAttribute('role', 'listitem'); col.setAttribute('aria-label', it[0] + ': ' + it[1] + ' de ' + base + ' pessoas (' + p + '%)');
      var v = el('div', 'cp-col-v'); v.appendChild(el('b', null, p + '%')); v.appendChild(el('span', null, it[1] + (it[1] === 1 ? ' pessoa' : ' pessoas')));
      var area = el('div', 'cp-col-a'), bar = el('i'); area.appendChild(bar);
      var h = Math.max(it[1] / max * 100, 4);
      if (calm) bar.style.height = h + '%'; else requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.height = h + '%'; }); });
      col.appendChild(v); col.appendChild(area); col.appendChild(el('span', 'cp-col-l', it[0])); chart.appendChild(col);
    });
    c.appendChild(chart);
    if (cfg.rodape) { var r = cfg.rodape(items, base); if (r) c.appendChild(el('p', 'cp-gasto-n', r)); }
    return c;
  }
  function gasto(items, base) {
    return colunas('Quanto gastou nos últimos 12 meses', 'Faixas de gasto em compras do segmento. A altura de cada coluna mostra a parte dos consumidores.', items, base, {
      neutro: /não/i,
      rodape: function (it, b) {
        var nao = it.filter(function (x) { return /não/i.test(x[0]); })[0], r = it.filter(function (x) { return !/não/i.test(x[0]); }).sort(function (p, q) { return q[1] - p[1]; })[0];
        return nao ? pct(nao[1], b) + '% não compraram nesse período; entre os que compraram, a faixa mais comum foi ' + (r ? r[0] : '—') + '.' : null;
      }
    });
  }
  function hbars(title, sub, items, base, iconFn) {
    var c = card(title, sub);
    items.forEach(function (it) {
      var r = el('div', 'cp-ch'), m = el('div', 'cp-ch-m'), h = el('div', 'cp-ch-h');
      if (iconFn) { var ib = el('span', 'cp-ch-i'); ib.appendChild(icon(iconFn(it[0]), 18)); r.appendChild(ib); }
      h.appendChild(el('span', null, it[0])); h.appendChild(el('b', null, pct(it[1], base) + '%'));
      var tr = el('div', 'cp-tr'), f = el('i'); tr.appendChild(f); m.appendChild(h); m.appendChild(tr); r.appendChild(m); c.appendChild(r);
      var w = it[1] / base * 100; if (calm) f.style.width = w + '%'; else requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = w + '%'; }); });
    });
    return c;
  }
  function iconDec(l) {
    l = l.toLowerCase();
    if (l.indexOf('preço') > -1) return 'tag'; if (l.indexOf('parcel') > -1) return 'card'; if (l.indexOf('atendimento') > -1) return 'smile';
    if (l.indexOf('variedade') > -1) return 'bag'; return 'store';
  }
  function compra(d) {
    var items = d.g.compra, base = d.gb.compra;
    var c = card('Onde o consumidor compra', 'Cada pessoa pode marcar mais de um lugar.', 'cp-compra');
    var row = el('div', 'cp-rings');
    items.forEach(function (it, i) {
      var w = el('div', 'cp-ring-i'); w.style.setProperty('--tone', i === 0 ? 'var(--green-2)' : '#B8860B');
      w.appendChild(ring(pct(it[1], base), i === 0 ? 'store' : 'globe', 96)); w.appendChild(el('span', null, it[0])); row.appendChild(w);
    });
    c.appendChild(row);
    if (d.g.itens && d.g.itens.length) { c.appendChild(el('p', 'cp-mini', 'O que mais compram')); d.g.itens.forEach(function (it) {
      var r = el('div', 'cp-ch'), m = el('div', 'cp-ch-m'), h = el('div', 'cp-ch-h'); h.appendChild(el('span', null, it[0])); h.appendChild(el('b', null, pct(it[1], d.gb.itens) + '%'));
      var tr = el('div', 'cp-tr'), f = el('i'); tr.appendChild(f); m.appendChild(h); m.appendChild(tr); r.appendChild(m); c.appendChild(r);
      var w = it[1] / d.gb.itens * 100; if (calm) f.style.width = w + '%'; else requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = w + '%'; }); });
    }); }
    else if (d.itensVarios) c.appendChild(el('p', 'cp-mini', 'Os itens mais comprados mudam em cada segmento. Veja o painel de cada um.'));
    return c;
  }
  function avaliacao(d) {
    var cinco = !!d.g.aval, rows = cinco ? d.g.aval : d.si;
    var c = card('Como avalia o comércio local', cinco ? 'Saldo = satisfeitos menos insatisfeitos, em pontos percentuais. A barra mostra todas as respostas.' : 'Saldo = satisfeitos menos insatisfeitos, em pontos percentuais. A barra mostra satisfeitos, insatisfeitos e os demais.');
    var g = el('div', 'cp-sat');
    rows.forEach(function (a) {
      var v = a[1], sat, ins, t;
      if (cinco) { t = v.reduce(function (s, x) { return s + x; }, 0); sat = v[3] + v[4]; ins = v[0] + v[1]; } else { sat = v[0]; ins = v[1]; t = v[2]; }
      var saldo = pct(sat - ins, t);
      var b = el('div', 'cp-sat-i ' + (saldo > 0 ? 'pos' : saldo < 0 ? 'neg' : 'neu'));
      b.appendChild(icon(saldo > 0 ? 'smile' : saldo < 0 ? 'tag' : 'store', 22));
      b.appendChild(el('b', null, (saldo > 0 ? '+' : saldo < 0 ? '−' : '') + Math.abs(saldo)));
      b.appendChild(el('span', null, a[0]));
      var st = el('div', 'cp-stack');
      if (cinco) v.forEach(function (x, i) { if (!x) return; var sg = el('i', 's' + (i + 1)); sg.style.flexGrow = x; sg.setAttribute('title', NIV[i] + ': ' + x + ' (' + pct(x, t) + '%)'); st.appendChild(sg); });
      else [[ins, 's1', 'Insatisfeitos'], [t - sat - ins, 's3', 'Neutros ou sem opinião'], [sat, 's4', 'Satisfeitos']].forEach(function (x) { if (x[0] > 0) { var sg = el('i', x[1]); sg.style.flexGrow = x[0]; sg.setAttribute('title', x[2] + ': ' + x[0] + ' (' + pct(x[0], t) + '%)'); st.appendChild(sg); } });
      b.appendChild(st); g.appendChild(b);
    });
    c.appendChild(g);
    var lg = el('div', 'd-leg cp-leg');
    (cinco ? NIV.map(function (n, i) { return [n, i + 1]; }) : [['Insatisfeitos', 1], ['Neutros ou sem opinião', 3], ['Satisfeitos', 4]]).forEach(function (x) {
      var it = el('span', 'cp-leg-i'); it.appendChild(el('i', 's' + x[1])); it.appendChild(document.createTextNode(x[0])); lg.appendChild(it);
    });
    c.appendChild(lg); return c;
  }
  function notas(d) {
    var l = d.notas;
    if (!l) {
      l = [];
      if (d.g.pagto && d.g.pagto.length) l.push('A forma de pagamento mais usada é ' + d.g.pagto[0][0].toLowerCase() + ' (' + pct(d.g.pagto[0][1], d.gb.pagto) + '%).');
      if (d.g.canais && d.g.canais.length) l.push('O canal mais citado para descobrir ofertas é ' + d.g.canais[0][0] + ' (' + pct(d.g.canais[0][1], d.gb.canais) + '%).');
      if (d.k.credito && d.k.credito[1]) l.push(pct(d.k.credito[0], d.k.credito[1]) + '% já adiaram ou deixaram de comprar por falta de parcelamento ou crédito.');
    }
    if (!l.length) return null;
    var c = card('O que isso quer dizer', null, 'cp-notes'), u = el('ul'); l.forEach(function (x) { u.appendChild(el('li', null, x)); }); c.appendChild(u); return c;
  }

  /* ---------- montagem ---------- */
  var root = document.getElementById('cp'), nav = document.getElementById('seg-nav'), btns = {}, atual = 'geral';
  function vazio(view) {
    var c = el('article', 'card d-card d-empty'); c.appendChild(el('h3', null, 'Os resultados deste segmento chegam em breve'));
    c.appendChild(el('p', 'd-sub', 'Ainda estamos reunindo as respostas dos consumidores. Quando os dados forem enviados, os gráficos aparecem aqui.'));
    var a = el('a', 'btn btn-primary btn-sm', 'Participar da pesquisa →'); a.href = 'index.html#participe'; c.appendChild(a); return c;
  }
  function montar(view) {
    root.textContent = ''; var d = obter(view);
    if (!d) { root.appendChild(vazio(view)); return; }
    root.appendChild(resumo(d, view)); root.appendChild(conversa(d));
    var G = d.g, B = d.gb;
    var quem = [];
    if (G.origem) quem.push(hbars('De onde vêm', 'Local de residência dos respondentes.', G.origem, B.origem));
    if (G.faixa) quem.push(colunas('Faixa etária', 'Idade dos respondentes.', G.faixa, B.faixa));
    if (G.renda) quem.push(colunas('Renda familiar mensal', 'Em salários mínimos (SM) por mês.', G.renda, B.renda, { neutro: /não informou/i, rodape: function (it, b) {
      var ate4 = it.filter(function (x) { return /^(até 1 sm|1 a 2 sm|2 a 4 sm)$/i.test(x[0]); }).reduce(function (s, x) { return s + x[1]; }, 0);
      return ate4 ? pct(ate4, b) + '% das famílias têm renda de até 4 salários mínimos.' : null; } }));
    if (quem.length) { var sq = sec('Quem respondeu'), gq = el('div', 'cp-g3'); quem.forEach(function (x) { gq.appendChild(x); }); sq.appendChild(gq); root.appendChild(sq); }
    var s2 = sec('Compra, pagamento e ofertas'), grid = el('div', 'd-grid');
    if (G.compra) grid.appendChild(compra(d));
    if (G.decisao) grid.appendChild(hbars('O que pesa na escolha da loja', 'Cada pessoa pode marcar mais de um fator.', G.decisao, B.decisao, iconDec));
    if (G.pagto) grid.appendChild(pagamento(G.pagto, B.pagto));
    if (G.impacto) grid.appendChild(colunas('Falta de parcelamento ou crédito', 'Já deixou de comprar ou adiou uma compra por esse motivo?', G.impacto, B.impacto, { tons: ['ok', 'bad', 'bad2'],
      rodape: function (it, b) { var s = it.slice(1).reduce(function (a, x) { return a + x[1]; }, 0); return pct(s, b) + '% já adiaram ou desistiram de comprar.'; } }));
    if (G.precos) grid.appendChild(colunas('Preços nos últimos 6 meses', 'Como o consumidor sentiu a variação dos preços.', G.precos, B.precos, { tons: ['warn', 'ok', 'bad'] }));
    if (G.canais) grid.appendChild(canais(G.canais, B.canais));
    if (G.gasto) grid.appendChild(gasto(G.gasto, B.gasto));
    var n = notas(d); if (n) { n.classList.add('cp-notes'); grid.appendChild(n); }
    if (grid.childNodes.length) { s2.appendChild(grid); root.appendChild(s2); }
    if (G.aval || d.si) { var s3 = sec('A experiência de compra'); s3.appendChild(avaliacao(d)); root.appendChild(s3); }
    var rv = root.querySelectorAll('.reveal');
    if (calm || !('IntersectionObserver' in window)) rv.forEach(function (x) { x.classList.add('in'); });
    else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 }); rv.forEach(function (x) { io.observe(x); }); }
  }
  function ir(view) {
    atual = view;
    Object.keys(btns).forEach(function (k) { btns[k].setAttribute('aria-pressed', k === view ? 'true' : 'false'); });
    montar(view); try { history.replaceState(null, '', '#' + view); } catch (e) {}
  }
  function pill(id, label, has) {
    var b = el('button', 'd-pill' + (has ? '' : ' off'), label); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { ir(id); }); nav.appendChild(b); btns[id] = b;
  }
  pill('geral', 'Geral', true);
  S.forEach(function (s) { pill(String(s.id), s.curto, ok(s.id)); });
  var h = (location.hash || '').slice(1); if (!btns[h]) h = 'geral'; ir(h);

  /* PDF / impressão */
  var pb = document.getElementById('print-btn');
  if (pb) {
    var t0 = document.title;
    function antes() {
      var v = document.querySelector('#seg-nav [aria-pressed="true"]'), s = document.getElementById('ph-sub');
      var nome = v ? v.textContent : 'Geral';
      if (s) s.textContent = 'Painel dos consumidores · ' + nome + (DADOS.atualizado ? ' · dados atualizados em ' + DADOS.atualizado : '');
      document.title = 'OBVA-Capanema - Consumidores - ' + nome;
    }
    window.addEventListener('beforeprint', antes); window.addEventListener('afterprint', function () { document.title = t0; });
    pb.addEventListener('click', function () { antes(); window.print(); });
  }
})();
