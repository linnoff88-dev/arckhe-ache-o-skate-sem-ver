/* sentir.js — achar o skate só pelas juntas (modelo simplificado, ARCKHÉ AI).
 *
 * Vista de lado: x = para a direita, z = para cima, em metros. O chão é z = 0.
 * O robô manda o pé descer até um ponto ABAIXO do chão. Quem para o pé é o que estiver no caminho:
 * o chão, o shape ou a ponta levantada do skate. A junta para antes do que foi mandado, e essa diferença
 * é a única pista que o programa usa. Ele nunca lê a posição do skate.
 *
 * As medidas da perna e o erro do sensor são de EXEMPLO. O robô da pesquisa não usa esta conta escrita:
 * ele aprendeu a reagir treinando em simulação.
 */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else raiz.Sentir = f();
})(this, function () {
  'use strict';
  var G = { coxa: 0.36, canela: 0.36, quadril: 0.68, recuo: 0.12, tornozelo: 0.06, alvo: -0.02, shape: 0.11, ponta: 0.14, sobe: 0.055,
    curto: 0.79, comprido: 1.79, limite: 1.6, ruido: 0.3 * Math.PI / 180 };
  var GR = Math.PI / 180;

  /* números "aleatórios" que se repetem com a mesma semente */
  function sorte(s) { var a = (s * 2654435761) >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function novoSkate(semente, comprido) {
    var c = comprido ? G.comprido : G.curto, folga = G.limite - 0.1 - c / 2;
    return { centro: (sorte(semente)() * 2 - 1) * folga, comp: c };
  }
  function pontaDireita(s) { return s.centro + s.comp / 2; }

  /* altura do que está debaixo do pé em x */
  function altura(s, x) {
    var d = s.comp / 2 - Math.abs(x - s.centro);
    if (d < 0) return 0;
    return G.shape + (d < G.ponta ? G.sobe * (1 - d / G.ponta) : 0);
  }

  /* perna de duas peças: posição do tornozelo (em relação ao quadril) -> ângulos do quadril e do joelho, e o caminho de volta */
  function angulos(dx, dz) {
    var r = Math.min(Math.hypot(dx, dz), G.coxa + G.canela - 1e-6), dir = Math.atan2(dx, -dz);
    var j = Math.PI - Math.acos((G.coxa * G.coxa + G.canela * G.canela - r * r) / (2 * G.coxa * G.canela));
    var q = dir + Math.acos((G.coxa * G.coxa + r * r - G.canela * G.canela) / (2 * G.coxa * r));
    return { quadril: q, joelho: j };
  }
  function posicao(a) {
    return { dx: G.coxa * Math.sin(a.quadril) + G.canela * Math.sin(a.quadril - a.joelho), dz: -G.coxa * Math.cos(a.quadril) - G.canela * Math.cos(a.quadril - a.joelho) };
  }
  function pernaEm(z) { return angulos(G.recuo, z + G.tornozelo - G.quadril); }

  /* um toque: o que foi mandado, o que a junta mediu e a altura que sai dessa medida */
  function tocar(s, x, acaso) {
    var mandou = pernaEm(G.alvo), parou = pernaEm(altura(s, x)), e = function () { return acaso ? (acaso() + acaso() - 1) * G.ruido : 0; };
    var mediu = { quadril: parou.quadril + e(), joelho: parou.joelho + e() };
    var h = posicao(mediu).dz + G.quadril - G.tornozelo;
    return { x: x, mandou: mandou, mediu: mediu, difQuadril: (mediu.quadril - mandou.quadril) / GR, difJoelho: (mediu.joelho - mandou.joelho) / GR, h: h, tipo: tipo(h) };
  }
  function tipo(h) { return h < 0.05 ? 'chao' : h < 0.125 ? 'shape' : 'ponta'; }

  /* o programa: só recebe os toques já dados. Devolve o próximo lugar, ou a resposta. */
  var PASSOS = [0, 0.6, -0.6, 1.2, -1.2];
  function proximo(toques) {
    var sk = toques.filter(function (t) { return t.tipo !== 'chao'; }).map(function (t) { return t.x; });
    if (!sk.length) return toques.length < PASSOS.length ? { x: PASSOS[toques.length], fase: 'procura' } : { fim: true, x: null };
    var dentro = Math.max.apply(null, sk), fora = G.limite;
    toques.forEach(function (t) { if (t.tipo === 'chao' && t.x > dentro) fora = Math.min(fora, t.x); });
    if (fora - dentro <= 0.03) return { fim: true, x: (dentro + fora) / 2 };
    return { x: fora - dentro > 0.8 ? dentro + 0.4 : (dentro + fora) / 2, fase: 'cerca' };
  }
  function resolver(s, semente) {
    var acaso = sorte(semente || 1), t = [], p;
    while (!(p = proximo(t)).fim && t.length < 40) t.push(tocar(s, p.x, acaso));
    return { toques: t, resposta: p.x, erro: p.x === null ? null : Math.abs(p.x - pontaDireita(s)) };
  }
  return { G: G, sorte: sorte, novoSkate: novoSkate, pontaDireita: pontaDireita, altura: altura, angulos: angulos, posicao: posicao, pernaEm: pernaEm, tocar: tocar, tipo: tipo, proximo: proximo, resolver: resolver };
});
