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
