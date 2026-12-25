/* simulador.js — desenho e controles. A conta fica em sentir.js; os textos, em textos.js. */
(function () {
  'use strict';
  var M = window.Sentir, G = M.G, Q = new URLSearchParams(location.search), $ = function (i) { return document.getElementById(i); };
  var lang = TEXTOS[Q.get('lang')] ? Q.get('lang') : 'pt', X = TEXTOS[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  document.title = X.nome + ' · ' + X.simulador;
  document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = X[e.getAttribute('data-t')]; });
  $('guia').textContent = X.guia; $('guia').href = '../guia/' + (lang === 'pt' ? '' : lang + '/');
  if (Q.get('limpo') === '1') document.body.classList.add('limpo');
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, semFrase = Q.get('frase') === '0';
  var COR = { chao: '#8b93a7', shape: '#5eead4', ponta: '#6C67BD' };
  var AR = 0.30; /* altura do pé parado no ar */

  /* x = onde está o pé; z = altura do pé; luz 0..1; passo = pernada ao andar */
  var S;
  function comeca(semente, comprido) {
    S = { semente: semente, comprido: comprido, sk: M.novoSkate(semente, comprido), acaso: M.sorte(semente + 77), toques: [], x: 0, z: AR, passo: 0, luz: 0, resp: null, quem: null, ocupado: false, vez: (S ? S.vez : 0) + 1 };
  }
  comeca(+(Q.get('semente') || 0) || 1 + Math.floor(Math.random() * 9999), Q.get('comprido') === '1');

  /* ---------- desenho ---------- */
  var cv = $('c'), cx = cv.getContext('2d'), W, H, esc, camX = 0, chaoY;
  function px(x) { return W / 2 + (x - camX) * esc; }
  function py(z) { return chaoY - z * esc; }
  function membro(a, b, l, cor, borda) {
    cx.lineCap = 'round'; cx.strokeStyle = borda || '#10141f'; cx.lineWidth = (l + 0.014) * esc; cx.beginPath(); cx.moveTo(px(a[0]), py(a[1])); cx.lineTo(px(b[0]), py(b[1])); cx.stroke();
    cx.strokeStyle = cor; cx.lineWidth = l * esc; cx.stroke();
  }
  function bola(p, r, cor) { cx.fillStyle = cor; cx.beginPath(); cx.arc(px(p[0]), py(p[1]), r * esc, 0, 7); cx.fill(); }
  function caminho(ps) { cx.beginPath(); ps.forEach(function (p, i) { cx[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); }); cx.closePath(); }
  function peDe(t, cor) { /* t = tornozelo */
    caminho([[t[0] - 0.055, t[1] - 0.06], [t[0] + 0.125, t[1] - 0.06], [t[0] + 0.12, t[1] - 0.035], [t[0] + 0.04, t[1] + 0.012], [t[0] - 0.045, t[1] + 0.005]]);
    cx.fillStyle = cor; cx.strokeStyle = '#10141f'; cx.lineWidth = 0.008 * esc; cx.fill(); cx.stroke();
  }
  function perna(q, t, frente) {
    var a = M.angulos(t[0] - q[0], t[1] - q[1]), j = [q[0] + G.coxa * Math.sin(a.quadril), q[1] - G.coxa * Math.cos(a.quadril)];
    var c1 = frente ? '#eef1f7' : '#8f98ab', c2 = frente ? '#d5dbe7' : '#7b8497';
    membro(j, t, 0.075, c2); membro(q, j, 0.10, c1); peDe(t, frente ? '#3d4557' : '#2b3140');
    bola(j, 0.052, '#2a3040'); bola(j, 0.026, frente && S.sente ? '#6C67BD' : '#5b657a'); bola(t, 0.028, '#2a3040');
    return j;
  }
  function skate(alfa) {
    var s = S.sk, e = s.centro - s.comp / 2, d = s.centro + s.comp / 2, h = G.shape, u = G.sobe, k = G.ponta, g = 0.02;
    cx.globalAlpha = alfa;
    [e + k + 0.06, d - k - 0.06].forEach(function (x) { bola([x, 0.036], 0.036, '#f4f1e6'); bola([x, 0.036], 0.014, '#8a8f9c'); membro([x, 0.06], [x, h - g], 0.022, '#9aa3b5'); });
    caminho([[e, h + u], [e + k, h], [d - k, h], [d, h + u], [d, h + u - g], [d - k, h - g], [e + k, h - g], [e, h + u - g]]);
    cx.fillStyle = '#e0563b'; cx.fill(); cx.strokeStyle = '#ffd9c9'; cx.lineWidth = 0.006 * esc; cx.stroke();
    cx.globalAlpha = 1;
  }
  function texto(t, x, y, tam, cor, al) {
    cx.font = '800 ' + tam + 'px Sora, sans-serif'; cx.textAlign = al || 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    var w = cx.measureText(t).width / 2 + 8; if (!al) x = Math.max(w, Math.min(W - w, x));
    cx.lineWidth = tam / 4; cx.strokeStyle = 'rgba(5,8,16,.9)'; cx.strokeText(t, x, y); cx.fillStyle = cor; cx.fillText(t, x, y);
  }
  function desenha() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; if (!W) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var larg = Math.max(1.9, Math.min(3.7, W / H * 1.95)); chaoY = H * 0.83; esc = Math.min(W / larg, chaoY * (semFrase ? 0.95 : 0.86) / 1.5); larg = W / esc;
    camX = larg >= 3.6 ? 0 : Math.max(-(1.85 - larg / 2), Math.min(1.85 - larg / 2, S.x));
    /* sala: escura até a luz acender */
    var L = S.luz, f = cx.createLinearGradient(0, 0, 0, H), m = function (a, b) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * L); }) + ')'; };
    f.addColorStop(0, m([9, 12, 22], [52, 92, 142])); f.addColorStop(0.79, m([17, 23, 41], [110, 152, 196])); f.addColorStop(0.80, m([25, 31, 48], [76, 86, 104])); f.addColorStop(1, m([10, 13, 22], [44, 51, 66]));
    cx.fillStyle = f; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = 'rgba(200,215,240,.45)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, chaoY); cx.lineTo(W, chaoY); cx.stroke();
    var tam = Math.max(12, Math.min(26, W / 46));

    /* robô: corpo, perna de apoio atrás, perna que toca na frente */
    var q = [S.x - G.recuo, G.quadril], ap = [q[0] - 0.17 + 0.05 * Math.sin(S.passo), G.tornozelo + 0.05 * Math.abs(Math.sin(S.passo))], om = [q[0] - 0.02, q[1] + 0.47];
    membro([om[0] - 0.02, om[1] - 0.02], [om[0] - 0.24, om[1] - 0.17], 0.06, '#8f98ab'); membro([om[0] - 0.24, om[1] - 0.17], [om[0] - 0.33, om[1] + 0.02], 0.05, '#7b8497');
    perna([q[0] - 0.03, q[1]], ap, false);
    if (L > 0.01) skate(L);
    caminho([[q[0] - 0.10, q[1] + 0.02], [q[0] + 0.09, q[1] + 0.02], [q[0] + 0.115, q[1] + 0.44], [q[0] + 0.05, q[1] + 0.52], [q[0] - 0.10, q[1] + 0.52], [q[0] - 0.14, q[1] + 0.42]]);
    var g = cx.createLinearGradient(px(q[0] - 0.14), 0, px(q[0] + 0.12), 0); g.addColorStop(0, '#b9c1d0'); g.addColorStop(0.6, '#f3f5fa'); g.addColorStop(1, '#cdd4e1');
    cx.fillStyle = g; cx.strokeStyle = '#10141f'; cx.lineWidth = 0.01 * esc; cx.fill(); cx.stroke(); bola(q, 0.075, '#2a3040');
    membro([om[0], om[1] - 0.02], [om[0] + 0.17, om[1] - 0.20], 0.065, '#dfe4ee'); membro([om[0] + 0.17, om[1] - 0.20], [om[0] + 0.36, om[1] - 0.10], 0.055, '#cdd4e1'); bola([om[0] + 0.38, om[1] - 0.09], 0.035, '#2a3040');
    /* cabeça com a venda */
    var cb = [q[0] + 0.0, q[1] + 0.665]; membro([q[0] - 0.01, q[1] + 0.52], [cb[0], cb[1] - 0.06], 0.06, '#2a3040');
    cx.fillStyle = '#e9edf5'; cx.strokeStyle = '#10141f'; cx.lineWidth = 0.01 * esc; cx.beginPath(); cx.ellipse(px(cb[0]), py(cb[1]), 0.095 * esc, 0.12 * esc, 0, 0, 7); cx.fill(); cx.stroke();
    cx.save(); cx.clip(); cx.fillStyle = '#0a0d15'; cx.fillRect(px(cb[0] + 0.005), py(cb[1] + 0.085), 0.12 * esc, 0.16 * esc); cx.fillStyle = '#b3262d'; cx.fillRect(px(cb[0] - 0.11), py(cb[1] + 0.05), 0.24 * esc, 0.062 * esc); cx.restore();
    membro([cb[0] - 0.09, cb[1] + 0.02], [cb[0] - 0.17, cb[1] - 0.03], 0.018, '#b3262d', '#5e1216');

    /* marcas do que o pé sentiu */
    S.toques.forEach(function (t, i) {
      cx.strokeStyle = COR[t.tipo]; cx.lineWidth = Math.max(4, 0.020 * esc); cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(px(t.x - 0.028), py(t.h)); cx.lineTo(px(t.x + 0.028), py(t.h)); cx.stroke();
      if (t.tipo !== 'chao') { cx.setLineDash([3, 5]); cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(px(t.x), py(t.h)); cx.lineTo(px(t.x), py(0)); cx.stroke(); cx.setLineDash([]); }
      if (!S.toques.some(function (o, k) { return k < i && Math.abs(o.x - t.x) < 0.09 && (i - k) % 2 === 0; })) texto(String(i + 1), px(t.x), chaoY + tam * (1.15 + 0.95 * (i % 2)), tam * 0.78, COR[t.tipo]);
    });
    /* onde o pé queria chegar */
    if (S.sente) {
      cx.setLineDash([6, 6]); cx.strokeStyle = '#ff9d9d'; cx.lineWidth = 2; peMeta(S.x, G.alvo); cx.setLineDash([]);
    }
    var j = perna(q, [S.x, S.z + G.tornozelo], true);
    if (S.sente) {
      cx.strokeStyle = 'rgba(250,204,21,.8)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(px(j[0]), py(j[1]), 0.085 * esc, 0, 7); cx.stroke();
      texto(X.joelho + ' +' + n1(S.sente.difJoelho) + '°', px(j[0] + 0.12), py(j[1] + 0.02), tam, '#6C67BD', px(j[0]) > W * 0.7 ? undefined : 'left');
    }
    /* resposta e gabarito */
    if (S.resp !== null) bandeira(S.resp, X.resposta, '#697B93', 0.40, tam);
    if (L > 0.5) bandeira(M.pontaDireita(S.sk), X.aqui, '#4ade80', 0.27, tam);
    cv.setAttribute('aria-label', $('frase').textContent || X.h1);
  }
  function peMeta(x, z) { caminho([[x - 0.055, z], [x + 0.125, z], [x + 0.12, z + 0.025], [x + 0.04, z + 0.072], [x - 0.045, z + 0.065]]); cx.stroke(); }
  function bandeira(x, t, cor, alt, tam) { cx.strokeStyle = cor; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(px(x), py(0)); cx.lineTo(px(x), py(alt)); cx.stroke(); texto(t, px(x), py(alt) - tam * 0.7, tam, cor); }

  /* ---------- textos e painéis ---------- */
  function n1(v) { var t = Math.abs(v).toFixed(1); return lang === 'en' ? t : t.replace('.', ','); }
  function troca(t, o) { return t.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function erroCm() { return Math.round(Math.abs(S.resp - M.pontaDireita(S.sk)) * 100); }
  function plural(n) { return n === 1 ? X.umToque : troca(X.nToques, { n: n }); }
  function frase() {
    if (S.resp !== null && S.luz > 0.5) return troca(S.quem === 'programa' ? X.fPrograma : erroCm() <= 5 ? X.fAcertou : X.fErrou, { e: erroCm(), n: plural(S.toques.length) });
    if (S.sente) return X['f_' + S.sente.tipo];
    return S.toques.length ? X.fSegue : X.fInicio;
  }
  function barra(nome, v, max, txt, cor) { return '<div class="barra"><span>' + nome + '</span><span><i style="width:' + Math.max(1, Math.min(100, v / max * 100)).toFixed(1) + '%;background:' + cor + '"></i></span><b>' + txt + '</b></div>'; }
  function pinta() {
    var t = S.toques[S.toques.length - 1];
    $('frase').textContent = semFrase ? '' : frase();
    $('sx').value = S.x; $('ox').textContent = (S.x < 0 ? '−' : '') + Math.round(Math.abs(S.x) * 100) + ' cm';
    $('juntas').innerHTML = barra(X.joelho, t ? t.difJoelho : 0, 60, t ? '+' + n1(t.difJoelho) + '°' : '–', t ? COR[t.tipo] : '#333') + barra(X.quadril, t ? Math.abs(t.difQuadril) : 0, 60, t ? '+' + n1(t.difQuadril) + '°' : '–', t ? COR[t.tipo] : '#333');
    $('leitura').textContent = t ? troca(X['l_' + t.tipo], { h: Math.max(0, Math.round(t.h * 100)) }) : X.lNada;
    $('conta').textContent = plural(S.toques.length);
    $('bToca').disabled = $('bMarca').disabled = $('sx').disabled = S.ocupado || S.resp !== null; $('bProg').disabled = S.ocupado;
    $('bNovo').className = S.resp !== null && !S.ocupado ? 'forte' : ''; $('bLuz').setAttribute('aria-pressed', S.luz > 0.5); $('bComp').setAttribute('aria-pressed', S.comprido);
    desenha();
  }

  /* ---------- movimento: tudo é função do tempo, para a tela ao vivo e a gravação usarem o mesmo caminho ---------- */
  function suave(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function planoToque(x0, x1) { var anda = x0 === x1 ? 0 : 0.18 + 0.28 * Math.abs(x1 - x0); return { x0: x0, x1: x1, anda: anda, desce: anda + 0.22, fica: anda + 0.80, fim: anda + 1.0 }; }
  function quadroToque(p, t, toque) {
    S.x = p.x0 + (p.x1 - p.x0) * suave(p.anda ? t / p.anda : 1); S.passo = p.anda && t < p.anda ? t / p.anda * Math.PI * Math.max(1, Math.round(Math.abs(p.x1 - p.x0) / 0.35)) : 0;
    var alt = M.altura(S.sk, p.x1), k = t < p.anda ? 0 : t < p.fica ? suave((t - p.anda) / 0.22) : 1 - suave((t - p.fica) / 0.2);
    S.z = AR + (alt - AR) * k; S.sente = t >= p.desce && t < p.fica ? toque : null;
  }
  function anima(dur, f, fim) {
    var vez = S.vez, t0 = performance.now(); S.ocupado = true;
    if (reduz) { f(dur); S.ocupado = false; fim(); return pinta(); }
    (function g(t) { if (vez !== S.vez) return; var k = Math.max(0, (t - t0) / 1000); f(Math.min(k, dur)); if (k < dur) { pinta(); requestAnimationFrame(g); } else { S.ocupado = false; fim(); pinta(); } })(t0);
  }
  function toca(x, depois) {
    if (S.ocupado) return; var p = planoToque(S.x, x), t = M.tocar(S.sk, x, S.acaso), pos = false;
    anima(p.fim, function (s) { quadroToque(p, s, t); if (!pos && s >= p.desce) { pos = true; S.toques.push(t); } }, function () { if (reduz) S.sente = t; if (depois) depois(); });
  }
  function acende(quem) { S.quem = quem; anima(0.7, function (s) { S.luz = suave(s / 0.7); }, function () { S.sente = null; }); }
  function marca(x, quem) { S.sente = null; S.resp = x; acende(quem); }
  function programa() {
    var vez = S.vez;
    (function segue() { if (vez !== S.vez) return; var p = M.proximo(S.toques); if (p.fim) marca(p.x, 'programa'); else toca(p.x, function () { reduz ? segue() : setTimeout(segue, 60); }); })();
  }

  /* ---------- controles ---------- */
  function novo(mesmo, comprido) { comeca(mesmo ? S.semente : 1 + Math.floor(Math.random() * 9999), comprido); pinta(); }
  $('sx').oninput = function () { S.sente = null; S.x = +this.value; pinta(); };
  $('bToca').onclick = function () { toca(S.x); };
  $('bMarca').onclick = function () { marca(S.x, 'pessoa'); };
  $('bNovo').onclick = function () { novo(false, S.comprido); };
  $('bProg').onclick = function () { novo(true, S.comprido); programa(); };
  $('bComp').onclick = function () { novo(false, !S.comprido); };
  $('bLuz').onclick = function () { S.luz = S.luz > 0.5 ? 0 : 1; pinta(); };
  cv.onclick = function (e) { if (S.ocupado || S.resp !== null) return; var r = cv.getBoundingClientRect(); toca(Math.max(-G.limite, Math.min(G.limite, Math.round(((e.clientX - r.left - W / 2) / esc + camX) * 100) / 100))); };

  /* ---------- gravação de tela: ?demo=busca|toque&pausa=1 ; quadro(t) desenha o segundo t e devolve a duração ---------- */
  function roteiro() {
    var toques = [], cenas = [], t0 = 0.5, x = 0, i, lista;
    if (Q.get('demo') === 'toque') { lista = (Q.get('xs') || '0').split(',').map(Number); for (i = 0; i < lista.length; i++) toques.push(M.tocar(S.sk, lista[i], S.acaso)); }
    else { lista = M.resolver(S.sk, S.semente); toques = lista.toques; }
    toques.forEach(function (t) { var p = planoToque(x, t.x); if (Q.get('demo') === 'toque') { p.fica += 1.2; p.fim += 1.2; } cenas.push({ t0: t0, p: p, t: t }); t0 += p.fim + 0.06; x = t.x; });
    return { cenas: cenas, fim: t0, resp: Q.get('demo') === 'toque' ? null : lista.resposta };
  }
  var R0;
  window.quadro = function (t) {
    R0 = R0 || roteiro(); S.toques = []; S.sente = null; S.x = 0; S.z = AR; S.resp = null; S.luz = Q.get('luz') === '1' ? 1 : 0;
    R0.cenas.forEach(function (c) { if (t < c.t0) return; quadroToque(c.p, Math.min(t - c.t0, c.p.fim), c.t); if (t - c.t0 >= c.p.desce) S.toques.push(c.t); });
    if (R0.resp !== null && t > R0.fim) { S.resp = R0.resp; S.quem = 'programa'; S.luz = suave((t - R0.fim - 0.5) / 0.7); }
    pinta(); return R0.fim + 1.2;
  };
  if (Q.get('luz') === '1') S.luz = 1;
  if (Q.get('demo')) { var pos = Q.get('t'); window.quadro(pos === 'fim' ? 99 : +(pos || 0)); } else pinta();
  if (Q.get('demo') && !reduz && Q.get('pausa') !== '1') { var z = performance.now(); (function g(t) { window.quadro(((t - z) / 1000) % (R0.fim + 4)); requestAnimationFrame(g); })(z); }
  addEventListener('resize', pinta); if (document.fonts) document.fonts.ready.then(pinta);
})();
