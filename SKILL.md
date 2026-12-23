---
name: plantao-escolha-video
description: Vídeo animado de escolha A/B em que a audiência decide nos comentários e a maioria define o episódio seguinte. Personagens-cartão desenhados em canvas, cenário flat rotulado, HUD grosso, legenda palavra por palavra com pop, popup por objeto falado e tela final A × B. Use para séries de escolha, episódios narrados curtos e testes do motor.
---

# Plantão Escolha — vídeo A/B com motor de personagens-cartão

Formato das séries do @plantao.decide (Plantão da Madrugada, A Casa que
Escolhe): história animada vertical em que cada episódio termina numa
escolha A × B, a audiência vota com uma palavra nos comentários e o episódio
seguinte executa o caminho vencedor.

## O que o motor faz

- `kit/web/toon.js`: personagens-cartão desenhados em canvas (caneta com
  tinta, figurinos, chapéus, expressões, blink), canvas de desenho 600×1000.
- Cenas em canvas 2D 1080×1920 como função pura do quadro; render frame a
  frame com Playwright/Chromium headless (veja `exemplo-codigo/`).
- `kit/tools/captions.py`: legenda uma palavra por vez com pop + etiquetas.
- `kit/tools/timing.py`: tempo por palavra a partir do áudio e do roteiro,
  ajustado às pausas reais.
- Cenário flat claro e rotulado, personagem pequeno (~25–35% da altura),
  HUD grosso no topo com o contador da série (ex.: NOITE 3/7).

## Formato do episódio

- ~90 s de história; narração/diálogo desde o primeiro segundo.
- Abertura de continuação fixa: recapitulação em preto e branco, tela
  "vocês escolheram" com placar real falado e mostrado, episódio limpo.
- Gancho em 3 s: frame 1 já é a contradição ou a consequência do voto.
- Zero trecho parado, tensão crescente, vários cenários coerentes — lugar
  nomeado no roteiro aparece de verdade na tela.
- Texto = tela: tudo que é falado ou escrito acontece visível no mesmo
  momento; popup por objeto falado.
- Tela final A × B com riscos claros e uma palavra para comentar.
- Placar sempre real, contado dos comentários; voto do criador não conta
  como audiência. Sem voto de audiência, diga isso e siga o caminho
  previsto na bíblia — nunca invente placar.

## Antes de publicar

- Bíblia da história conferida: nenhum fato novo contradiz os estabelecidos
  (modelo em `docs/BIBLIA-MODELO.md`).
- Checklist frame a frame no arquivo final renderizado
  (`docs/CHECKLIST-CORTE.md`): tudo que é falado aparece; personagem no chão
  e dentro do cenário; prop no dono certo; só a boca de quem fala mexe; voz
  combina com o personagem; texto nunca cobre rosto.
- Thumbnail: gancho + EPISÓDIO 0X + nome da série embaixo.
- Comentário de votação colado e fixado na postagem, com as duas palavras.

Regras completas de produção em `docs/REGRAS-DE-PRODUCAO.md`.
