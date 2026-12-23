# Plantão Escolha — vídeos animados em que a audiência decide

Skill e kit abertos para produzir séries animadas verticais (1080×1920) em
que a audiência escolhe **A ou B** nos comentários e a maioria decide o
episódio seguinte. É o formato usado no Instagram
[@plantao.decide](https://www.instagram.com/plantao.decide), com as séries
**Plantão da Madrugada** e **A Casa que Escolhe**.

![Thumb do episódio 4 do Plantão da Madrugada](exemplos/plantao-ep4-thumb.png)

## Exemplos publicados

- Plantão da Madrugada — episódio 1: https://www.instagram.com/reel/DhIaXG3OfD6/
- Plantão da Madrugada — episódio 3: https://www.instagram.com/reel/DhOAtjiOkTl/
- A Casa que Escolhe — piloto: https://www.instagram.com/reel/DhOP6RpMyq6/
- A Casa que Escolhe — episódio 2: https://www.instagram.com/reel/DhQ8hBZuD_s/

| Plantão da Madrugada (ep. 4) | A Casa que Escolhe (piloto) | A Casa que Escolhe (ep. 2) |
|---|---|---|
| ![Folha de contato do ep. 4](exemplos/plantao-ep4-folha-contato.jpg) | ![Folha de contato do piloto](exemplos/casa-piloto-folha-contato.jpg) | ![Folha de contato do ep. 2](exemplos/casa-ep2-folha-contato.jpg) |

## O que tem aqui

- `SKILL.md` — a skill: quando usar, formato e regras da casa.
- `docs/REGRAS-DE-PRODUCAO.md` — playbook de produção (gancho, abertura,
  HUD, estrutura do episódio, votação).
- `docs/CHECKLIST-CORTE.md` — revisão final frame a frame antes de publicar.
- `docs/BIBLIA-MODELO.md` — estrutura da bíblia da história, com exemplo
  preenchido, para a série não ter furos de roteiro.
- `kit/` — motor de personagens-cartão (`web/toon.js`, canvas 2D) e
  ferramentas: legenda palavra por palavra com pop (`tools/captions.py`),
  sincronia por palavra (`tools/timing.py`), render frame a frame com
  Playwright (`tools/render.mjs`, `tools/serve.mjs`), mixagem e finalização
  com ffmpeg.
- `exemplo-codigo/` — código completo de um episódio real (Plantão da
  Madrugada, episódio 4), desenhado em canvas 2D e renderizado quadro a
  quadro: `web/ep04.js` + `render.mjs`.

## Como funciona o formato

1. Gancho nos primeiros 3 segundos: frame 1 já é a contradição ou a
   consequência do voto anterior.
2. Abertura fixa de continuação: recapitulação em preto e branco, tela
   "vocês escolheram" com o placar real e episódio limpo executando a decisão.
3. História de ~90 s, narração desde o primeiro segundo, zero trecho parado,
   vários cenários coerentes e tudo que é falado aparece na tela.
4. Tela final A × B: uma palavra para comentar. O episódio seguinte executa
   o caminho vencedor.

Placar de votação sempre real, contado dos comentários. Nada de número
inventado: com poucos votos, mostra-se o placar bruto.

## Como usar

Requisitos: Node.js, Python 3 com Pillow, ffmpeg e Chromium via Playwright.

```bash
# exemplo de episódio (canvas 2D, render quadro a quadro)
cd exemplo-codigo
npm install playwright-core
npx playwright install chromium   # ou aponte CHROME_PATH para um Chromium
node render.mjs frames            # gera thumb + frames de conferência
node render.mjs full              # render completo (precisa do áudio do episódio)
```

Para criar sua série: copie a estrutura de `docs/BIBLIA-MODELO.md`, escreva
o roteiro seguindo `docs/REGRAS-DE-PRODUCAO.md`, desenhe as cenas em canvas
(como em `exemplo-codigo/web/ep04.js`), gere a narração com o TTS da sua
preferência, sincronize com `kit/tools/timing.py` e revise com
`docs/CHECKLIST-CORTE.md` antes de publicar.

## Licença

MIT — veja [LICENSE](LICENSE). Componentes de terceiros e suas licenças em
[kit/LICENSES.md](kit/LICENSES.md) (three.js e toon.js em MIT, Montserrat em
SIL Open Font License).

Sem promessa de resultado: é a ferramenta e o método que usamos, abertos para
quem quiser estudar, adaptar e criar a própria série.
