# 🛹 Find the board blind

[![Find the board blind](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

A humanoid robot rides a skateboard without using a camera: it feels the board through its own joints. Find the board blind is a free simulator that helps you understand this idea and try to do the same. The room is dark, you choose where the robot steps, and you read from its knee whether there is floor or board at that spot. It is for anyone who saw the video and got curious, for teachers and for people who like building things. All you need is a browser. It is a simplified model, with example measurements: it is not the method used in the research.

📖 **User guide:** https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/guia/en/ · 🕹️ **Simulator:** https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/kit/?lang=en · 🛠️ **Build it from scratch:** [PLAYBOOK.en.md](PLAYBOOK.en.md)

🎬 [Explainer video (1 min 59 s, in Portuguese): This robot skateboards with no camera: how does it know where the board is?](https://www.youtube.com/watch?v=PmJK7efuT98)

🎬 [Short (35 s, in Portuguese): This robot skateboards with no camera. How?](https://www.youtube.com/watch?v=_e-icy6rU2k)

**Prompt to paste into your AI (Claude Code or Codex):**

```text
Read the repository https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver (the README and the file kit/sentir.js).
Explain to me in plain language how the difference between the requested angle and the measured angle at the knee shows where the board is.
Don't install or change anything until I say yes. Once I say yes, download the kit, run the tests and show that they passed.
```

## How much it costs

The simulator is free and there is no charge for using it. You only need a browser and an internet connection to open the page. It does not use AI or any paid service. AI only comes in if you want it to explain or change the code, through whatever subscription you already have.

## What's in the kit

This kit helps you understand how a robot feels the board without a camera, and lets you try to do the same. For that, you get:

**The simulator**

- **[Challenge in the dark](kit/index.html)**: you step, read the knee and mark where the board ends; the light comes on and shows your error in centimeters.
- **[Program that finds it on its own](kit/sentir.js)**: solves the same board using only the joint measurements, so you can compare the number of touches.
- **Long board**: a board 1 meter longer, to see whether your way of searching still works.
- **Light**: lights up the room whenever you want to check or explain it to someone.

**What comes with it**

- **[Three languages](kit/textos.js)**: the simulator opens in Portuguese, English and Spanish.
- **Ready-made prompt for your AI**: it's right above.
- **[Playbook](PLAYBOOK.en.md)**: shows how to rebuild the simulator starting from an empty folder, with prompts for the AI.
- **[10 automated tests](tests/sentir.test.js)**: they check the leg math and whether the program finds the tip on 2,000 randomly generated boards.

---

## The process, from start to finish

🧠 = session (you, or you with the AI) · ⚙️ = script (zero tokens)

| # | Step | Command / what happens | Who |
|---|---|---|---|
| 1 | Download | `git clone https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver && cd ache-o-skate-sem-ver` | 🧠 |
| 2 | Check the math | `node --test tests/sentir.test.js` → 10 tests passing | ⚙️ |
| 3 | Open | open `kit/index.html` in the browser (no server needed) | 🧠 |
| 4 | Experiment | change a measurement or the sensor error in `G`, in `kit/sentir.js`, and reload the page | 🧠 |
| 5 | Publish | `git push` → GitHub Pages publishes it automatically (`.github/workflows/pages.yml`) | ⚙️ |

## Technical setup

To use it: no requirements other than a browser. For the tests: Node 18 or newer, no packages. Tested on Linux on December 24, 2026. It uses no AI, API or server; only the Google fonts come from the internet.

| File | What it's for |
|---|---|
| `kit/sentir.js` | the math: leg → joints, joints → foot height, and the program that searches for the tip |
| `kit/simulador.js` | the drawing on the canvas, the controls and the animation |
| `kit/textos.js` | the texts in PT, EN and ES |
| `kit/index.html` | the page |
| `tests/sentir.test.js` | 10 tests: leg round trip, floor × board × tip, sensor error and 2,000 boards |

**Ready-made addresses** (`kit/index.html?…`): `lang=pt|en|es` · `semente=14` (the same board every time) · `comprido=1` · `luz=1` · `demo=busca` (the program searching) or `demo=toque&xs=0,0.6` (steps at the given spots, in meters) · `pausa=1&t=6` (stops at second 6; `t=fim` shows the result) · `limpo=1` (just the drawing) · `frase=0`.

### How the math works

- The foot is sent to 2 cm below the floor. The floor or the board always stops the foot before it gets there.
- The hip and knee joints are measured with a small random error (up to 0.3 degree).
- The measured angles give the height of the foot: close to zero is floor, close to 11 cm is the deck, above 12.5 cm is the raised tip.
- The program searches every 60 cm until it finds the board, moves to the right until it finds floor, and keeps halving the distance until only 3 cm are left.
- The function that decides the next touch (`proximo`) receives only the touches already made, never the position of the board.

### What it doesn't do

It doesn't simulate balance, wheels, speed or tricks, and the board doesn't move. The robot in the research doesn't use this math: it has a policy trained in simulation for each trick.

## Sources

- [The Blind Skateboarder, arXiv:2612.11084](https://arxiv.org/abs/2612.11084), Aditya Bhatt and colleagues, DFKI, TU Darmstadt and Tongji University, December 7, 2026
- [Project page](https://aditya.bhatts.org/TheBlindSkateboarder/), with the real videos and a [simulation in the browser](https://aditya.bhatts.org/TheBlindSkateboarder/#play)

The research is not ARCKHÉ AI's. The robot images in this guide are AI-made illustrations or screenshots of the simulator.

Open content from [ARCKHÉ AI](https://arckhe). License in the [LICENSE](LICENSE) file.
