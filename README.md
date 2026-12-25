# 🛹 Ache o skate sem ver

[![Ache o skate sem ver](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

Um robô humanoide anda de skate sem usar câmera: ele sente a prancha pelas próprias juntas. Ache o skate sem ver é um simulador grátis para você entender essa ideia e tentar fazer igual. A sala está escura, você escolhe onde o robô pisa e lê no joelho dele se ali tem chão ou skate. Serve para quem viu o vídeo e ficou curioso, para professor e para quem gosta de montar coisas. Precisa só de um navegador. É um modelo simplificado, com medidas de exemplo: não é o método da pesquisa.

📖 **Guia de uso:** https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/guia/ · 🕹️ **Simulador:** https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/kit/ · 🛠️ **Construir do zero:** [PLAYBOOK.md](PLAYBOOK.md)

🎬 [Vídeo explicativo (1 min 59 s): Este robô anda de skate sem câmera: como ele sabe onde está a prancha?](https://www.youtube.com/watch?v=PmJK7efuT98)

🎬 [Short (35 s): Este robô anda de skate sem câmera. Como?](https://www.youtube.com/watch?v=_e-icy6rU2k)

**Pedido para colar na sua IA (Claude Code ou Codex):**

```text
Leia o repositório https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver (o README e o arquivo kit/sentir.js).
Me explique em linguagem simples como a diferença entre o ângulo pedido e o ângulo medido no joelho mostra onde está o skate.
Não instale nem mude nada antes do meu sim. Com o meu sim, baixe o kit, rode os testes e mostre que passaram.
```

## Quanto custa

O simulador é grátis e não há cobrança por uso. Você só precisa de um navegador e de internet para abrir a página. Ele não usa IA nem serviço pago. A IA só entra se você quiser que ela explique ou mude o código, pela assinatura que você já tiver.

## O que vem no kit

Este kit serve para você entender como um robô sente o skate sem câmera e tentar fazer igual. Para isso, você recebe:

**O simulador**

- **[Desafio no escuro](kit/index.html)**: você pisa, lê o joelho e marca onde o skate termina; a luz acende e mostra o seu erro em centímetros.
- **[Programa que acha sozinho](kit/sentir.js)**: resolve o mesmo skate só com as medidas das juntas, para você comparar o número de toques.
- **Skate comprido**: uma prancha 1 metro maior, para ver se o seu jeito de procurar ainda funciona.
- **Luz**: acende a sala quando você quiser conferir ou explicar para alguém.

**O que vem junto**

- **[Três idiomas](kit/textos.js)**: o simulador abre em português, inglês e espanhol.
- **Pedido pronto para a sua IA**: está logo acima.
- **[Playbook](PLAYBOOK.md)**: mostra como refazer o simulador desde a pasta vazia, com pedidos para a IA.
- **[10 testes automáticos](tests/sentir.test.js)**: conferem a conta da perna e se o programa acha a ponta em 2.000 skates sorteados.

---

## O processo, do início ao fim

🧠 = sessão (você, ou você com a IA) · ⚙️ = script (zero token)

| # | Passo | Comando / o que acontece | Quem |
|---|---|---|---|
| 1 | Baixar | `git clone https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver && cd ache-o-skate-sem-ver` | 🧠 |
| 2 | Conferir a conta | `node --test tests/sentir.test.js` → 10 testes passando | ⚙️ |
| 3 | Abrir | abrir `kit/index.html` no navegador (não precisa de servidor) | 🧠 |
| 4 | Experimentar | mudar uma medida ou o erro do sensor em `G`, no `kit/sentir.js`, e recarregar a página | 🧠 |
| 5 | Publicar | `git push` → o GitHub Pages publica sozinho (`.github/workflows/pages.yml`) | ⚙️ |

## Instalação técnica

Para usar: nenhum pré-requisito além do navegador. Para os testes: Node 18 ou mais novo, sem pacotes. Testado em Linux em 24/12/2026. Não usa IA, API nem servidor; só as fontes do Google vêm da internet.

| Arquivo | Para quê |
|---|---|
| `kit/sentir.js` | a conta: perna → juntas, juntas → altura do pé, e o programa que procura a ponta |
| `kit/simulador.js` | o desenho no canvas, os controles e a animação |
| `kit/textos.js` | os textos em PT, EN e ES |
| `kit/index.html` | a página |
| `tests/sentir.test.js` | 10 testes: ida e volta da perna, chão × skate × ponta, erro de sensor e 2.000 skates |

**Endereços prontos** (`kit/index.html?…`): `lang=pt|en|es` · `semente=14` (o mesmo skate toda vez) · `comprido=1` · `luz=1` · `demo=busca` (o programa procurando) ou `demo=toque&xs=0,0.6` (pisadas nos lugares dados, em metros) · `pausa=1&t=6` (para no segundo 6; `t=fim` mostra o resultado) · `limpo=1` (só o desenho) · `frase=0`.

### Como a conta funciona

- O pé é mandado para 2 cm abaixo do chão. O chão ou o skate sempre param o pé antes.
- As juntas do quadril e do joelho são medidas com um pequeno erro sorteado (até 0,3 grau).
- Dos ângulos medidos sai a altura do pé: perto de zero é chão, perto de 11 cm é o shape, acima de 12,5 cm é a ponta levantada.
- O programa procura a cada 60 cm até achar o skate, anda para a direita até achar chão e divide a distância ao meio até sobrarem 3 cm.
- A função que decide o próximo toque (`proximo`) recebe só os toques já dados, nunca a posição do skate.

### O que ele não faz

Não simula equilíbrio, rodas, velocidade nem manobra, e a prancha não se mexe. O robô da pesquisa não usa esta conta: ele tem uma política treinada em simulação para cada manobra.

## Fontes

- [The Blind Skateboarder, arXiv:2612.11084](https://arxiv.org/abs/2612.11084), Aditya Bhatt e colegas, DFKI, TU Darmstadt e Universidade Tongji, 07/12/2026 (em inglês)
- [Página do projeto](https://aditya.bhatts.org/TheBlindSkateboarder/), com os vídeos reais e uma [simulação no navegador](https://aditya.bhatts.org/TheBlindSkateboarder/#play) (em inglês)

A pesquisa não é do ARCKHÉ AI. As imagens de robô deste guia são ilustrações feitas com IA ou telas do simulador.

Conteúdo aberto do [ARCKHÉ AI](https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver). Licença no arquivo [LICENSE](LICENSE).
