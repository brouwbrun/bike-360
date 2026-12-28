# Bike 360°

Jogo de downhill em 3D que roda direto no navegador, no celular ou no computador.

- `jogo/`: o jogo pronto. É esta pasta que vai para o ar.
- `blender/`: arquivos `.blend` e scripts que geram roupa, peças, pedras, montanhas e manobras.
- `ferramentas/`: scripts de teste, da abertura e do vídeo de apresentação.

## Testar no computador

    cd jogo
    python3 -m http.server 8000

Depois abra http://localhost:8000.

## Materiais usados

- Texturas e céus: Poly Haven e ambientCG (CC0)
- Corpo do ciclista: MakeHuman (CC0)
- Motor 3D: three.js r159 (MIT)

Os scripts do Blender e das ferramentas usam caminhos do ambiente onde foram feitos (`/home/claude`). Ajuste antes de rodar em outro lugar.

## Personagens, itens e modos

- `jogo/jogo.js`: `TIME` tem Piloto, Tremba e Rapidão (visual, ritmo em curva e reta, força no contato e vantagem de quem joga com cada um). `DIF` é a dificuldade de cada fase.
- `jogo/itens.js`: (itens na pista desligados em `COM_ITENS`) coletáveis, power-ups (`TIPO`, `ROTEIRO` por fase), obstáculos do Desafio Extremo, objetos de beira e os modos (`MODOS`, `META` com os tempos das medalhas).
- `jogo/extra.js`: `LOJA` (itens novos sempre no fim de cada lista, porque a posição fica salva no aparelho), ranking e telas.
- `api/ranking.js`: ranking do mundo, guardado no Blob `bike-360-ranking` da Vercel.
- `ferramentas/modos.py` e `ferramentas/bots.py`: corridas automáticas para conferir a dificuldade.
