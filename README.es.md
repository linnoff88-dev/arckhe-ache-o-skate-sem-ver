# 🛹 Encuentra la tabla sin ver

[![Encuentra la tabla sin ver](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

Un robot humanoide anda en patineta sin usar cámara: siente la tabla con sus propias articulaciones. Encuentra la tabla sin ver es un simulador gratuito para que entiendas esa idea e intentes hacer lo mismo. La sala está a oscuras, tú eliges dónde pisa el robot y lees en su rodilla si ahí hay suelo o tabla. Sirve para quien vio el video y se quedó con curiosidad, para docentes y para quien disfruta armando cosas. Solo hace falta un navegador. Es un modelo simplificado, con medidas de ejemplo: no es el método de la investigación.

📖 **Guía de uso:** https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/guia/es/ · 🕹️ **Simulador:** https://linnoff88-dev.github.io/arckhe-ache-o-skate-sem-ver/kit/?lang=es · 🛠️ **Construir desde cero:** [PLAYBOOK.es.md](PLAYBOOK.es.md)

🎬 [Video explicativo (1 min 59 s, en portugués): Este robot anda en skate sin cámara: ¿cómo sabe dónde está la tabla?](https://www.youtube.com/watch?v=PmJK7efuT98)

🎬 [Short (35 s, en portugués): Este robot anda en skate sin cámara. ¿Cómo?](https://www.youtube.com/watch?v=_e-icy6rU2k)

**Instrucción para pegar en tu IA (Claude Code o Codex):**

```text
Lee el repositorio https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver (el README y el archivo kit/sentir.js).
Explícame en lenguaje sencillo cómo la diferencia entre el ángulo pedido y el ángulo medido en la rodilla muestra dónde está la tabla.
No instales ni cambies nada antes de que yo te diga que sí. Cuando te diga que sí, descarga el kit, ejecuta las pruebas y muestra que pasaron.
```

## Cuánto cuesta

El simulador es gratuito y no se cobra por usarlo. Solo necesitas un navegador e internet para abrir la página. No usa IA ni ningún servicio de pago. La IA solo entra si quieres que te explique o cambie el código, con la suscripción que ya tengas.

## Qué incluye el kit

Este kit sirve para que entiendas cómo un robot siente la tabla sin cámara e intentes hacer lo mismo. Para eso, recibes:

**El simulador**

- **[Desafío a oscuras](kit/index.html)**: pisas, lees la rodilla y marcas dónde termina la tabla; la luz se enciende y muestra tu error en centímetros.
- **[Programa que la encuentra solo](kit/sentir.js)**: resuelve la misma tabla solo con las medidas de las articulaciones, para que compares el número de toques.
- **Tabla larga**: una tabla 1 metro más larga, para ver si tu manera de buscar sigue funcionando.
- **Luz**: enciende la sala cuando quieras comprobar o explicarle a alguien.

**Lo que viene incluido**

- **[Tres idiomas](kit/textos.js)**: el simulador se abre en portugués, inglés y español.
- **Pedido listo para tu IA**: está justo arriba.
- **[Playbook](PLAYBOOK.es.md)**: muestra cómo rehacer el simulador desde la carpeta vacía, con pedidos para la IA.
- **[10 pruebas automáticas](tests/sentir.test.js)**: comprueban el cálculo de la pierna y si el programa encuentra la punta en 2000 tablas elegidas al azar.

---

## El proceso, de principio a fin

🧠 = sesión (tú, o tú con la IA) · ⚙️ = script (cero tokens)

| # | Paso | Comando / qué sucede | Quién |
|---|---|---|---|
| 1 | Descargar | `git clone https://github.com/linnoff88-dev/arckhe-ache-o-skate-sem-ver && cd ache-o-skate-sem-ver` | 🧠 |
| 2 | Comprobar el cálculo | `node --test tests/sentir.test.js` → 10 pruebas aprobadas | ⚙️ |
| 3 | Abrir | abrir `kit/index.html` en el navegador (no hace falta servidor) | 🧠 |
| 4 | Experimentar | cambiar una medida o el error del sensor en `G`, en `kit/sentir.js`, y recargar la página | 🧠 |
| 5 | Publicar | `git push` → GitHub Pages publica solo (`.github/workflows/pages.yml`) | ⚙️ |

## Instalación técnica

Para usarlo: ningún requisito previo además del navegador. Para las pruebas: Node 18 o más reciente, sin paquetes. Probado en Linux el 24/12/2026. No usa IA, API ni servidor; solo las fuentes de Google vienen de internet.

| Archivo | Para qué |
|---|---|
| `kit/sentir.js` | el cálculo: pierna → articulaciones, articulaciones → altura del pie, y el programa que busca la punta |
| `kit/simulador.js` | el dibujo en el canvas, los controles y la animación |
| `kit/textos.js` | los textos en PT, EN y ES |
| `kit/index.html` | la página |
| `tests/sentir.test.js` | 10 pruebas: ida y vuelta de la pierna, suelo × tabla × punta, error de sensor y 2000 tablas |

**Direcciones listas** (`kit/index.html?…`): `lang=pt|en|es` · `semente=14` (la misma tabla cada vez) · `comprido=1` · `luz=1` · `demo=busca` (el programa buscando) o `demo=toque&xs=0,0.6` (pisadas en los lugares indicados, en metros) · `pausa=1&t=6` (se detiene en el segundo 6; `t=fim` muestra el resultado) · `limpo=1` (solo el dibujo) · `frase=0`.

### Cómo funciona el cálculo

- Al pie se le ordena ir a 2 cm por debajo del suelo. El suelo o la tabla siempre detienen el pie antes.
- Las articulaciones de la cadera y de la rodilla se miden con un pequeño error al azar (hasta 0,3 grados).
- De los ángulos medidos sale la altura del pie: cerca de cero es suelo, cerca de 11 cm es la parte plana de la tabla, por encima de 12,5 cm es la punta levantada.
- El programa busca cada 60 cm hasta encontrar la tabla, avanza hacia la derecha hasta encontrar suelo y divide la distancia a la mitad hasta que queden 3 cm.
- La función que decide el próximo toque (`proximo`) recibe solo los toques ya dados, nunca la posición de la tabla.

### Lo que no hace

No simula equilibrio, ruedas, velocidad ni trucos, y la tabla no se mueve. El robot de la investigación no usa este cálculo: tiene una política entrenada en simulación para cada truco.

## Fuentes

- [The Blind Skateboarder, arXiv:2612.11084](https://arxiv.org/abs/2612.11084), Aditya Bhatt y colegas, DFKI, TU Darmstadt y Universidad Tongji, 07/12/2026 (en inglés)
- [Página del proyecto](https://aditya.bhatts.org/TheBlindSkateboarder/), con los videos reales y una [simulación en el navegador](https://aditya.bhatts.org/TheBlindSkateboarder/#play) (en inglés)

La investigación no es de ARCKHÉ AI. Las imágenes de robot de esta guía son ilustraciones hechas con IA o capturas del simulador.

Contenido abierto de [ARCKHÉ AI](https://arckhe). Licencia en el archivo [LICENSE](LICENSE).
