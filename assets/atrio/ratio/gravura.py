"""Relógio do RATIO (02/12/2026): prepara a gravura em camadas para o ARCO.

A fonte (relogio-gravura-fonte.webp) é a gravura completa, com os textos dos
mostradores e os dois botões desenhados. O desenho não muda; só se separa:

  relogio-corpo.webp         o relógio sem fundo, sem os textos dos mostradores
                             (o ARCO os escreve em SVG, para traduzi-los) e sem
                             as cúpulas dos botões
  relogio-botao-ia.webp      a cúpula do botão da IA (cabeça e pescoço)
  relogio-botao-humano.webp  a cúpula do botão do humano
  relogio-face-vermelha.webp a face do mostrador da IA (vermelha), em disco
  relogio-face-branca.webp   a face do mostrador do humano (branca), em disco

As faces deixam o vermelho trocar de mostrador conforme a vez (repouso.css):
a vermelha pousa sobre o mostrador do humano e a branca sobre o da IA.

As cúpulas afundam no colar, que fica no corpo (repouso.css). As medidas que o
CSS e o SVG usam estão em GEOMETRIA, impressa ao fim.

Uso, na raiz do repositório:  python3 assets/atrio/ratio/gravura.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

PASTA = Path(__file__).resolve().parent
im = np.asarray(Image.open(PASTA / "relogio-gravura-fonte.webp").convert("RGB")).astype(np.float32)

# recorte: o relógio com 4 px de folga
X0, Y0, X1, Y1 = 198, 20, 1469, 925
VERMELHO = (213, 73, 36)
BRANCO = (253, 253, 251)

# 1) textos dos mostradores: o fundo de cada mostrador os cobre
for (x0, y0, x1, y1), cor in [
    ((470, 446, 666, 553), VERMELHO),   # IA / Pronta
    ((1012, 442, 1188, 486), BRANCO),   # HUMANO
    ((970, 496, 1230, 565), BRANCO),    # Começar (com a cedilha)
]:
    im[y0:y1, x0:x1] = cor

# faces dos mostradores (sem os textos), em disco, com a borda esfumada em 2 px
RAIO = 211
FACES = {"vermelha": (564, 513), "branca": (1100, 513)}
yy, xx = np.mgrid[-RAIO:RAIO + 1, -RAIO:RAIO + 1]
disco = np.clip(RAIO - np.hypot(xx, yy), 0, 2) / 2
for nome, (fx, fy) in FACES.items():
    face = im[fy - RAIO:fy + RAIO + 1, fx - RAIO:fx + RAIO + 1]
    rgba_f = np.dstack([face, disco * 255]).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba_f, "RGBA").save(PASTA / f"relogio-face-{nome}.webp", "WEBP", quality=90, alpha_quality=100, method=6)

im = im[Y0:Y1, X0:X1]
H, W, _ = im.shape
L = im.mean(axis=2)

# 2) fundo transparente: o claro que toca a borda da imagem (o relógio não tem vãos;
#    o mostrador branco, fechado pelo aro, fica)
claro = L > 214
nucleo = ndi.binary_erosion(claro, iterations=2, border_value=1)
rot, n = ndi.label(nucleo)
borda = set(np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))) - {0}
fundo = ndi.binary_dilation(np.isin(rot, list(borda)), iterations=3) & claro
franja = ndi.binary_dilation(fundo, iterations=2) & ~fundo
alfa = np.ones((H, W), np.float32)
alfa[fundo] = 0
TINTA = 18.0
alfa[franja] = np.clip((255 - L[franja]) / (255 - TINTA), 0, 1)
rgb = im.copy()
rgb[franja] = TINTA

# 3) cúpulas dos botões: tudo acima do colar (y = 144 na fonte), nas colunas de cada botão
CORTE = 144 - Y0
BOTOES = {"ia": (436 - X0, 640 - X0), "humano": (1028 - X0, 1236 - X0)}
rgba = np.dstack([rgb, alfa * 255]).clip(0, 255).astype(np.uint8)
geo = {}
for dono, (bx0, bx1) in BOTOES.items():
    cupula = rgba[0:CORTE, bx0:bx1].copy()
    Image.fromarray(cupula, "RGBA").save(PASTA / f"relogio-botao-{dono}.webp", "WEBP", quality=90, alpha_quality=100, method=6)
    rgba[0:CORTE, bx0:bx1, 3] = 0
    geo[dono] = dict(left=round(bx0 / W * 100, 3), width=round((bx1 - bx0) / W * 100, 3), w=bx1 - bx0, h=CORTE)
Image.fromarray(rgba, "RGBA").save(PASTA / "relogio-corpo.webp", "WEBP", quality=88, alpha_quality=100, method=6)

# textos dos mostradores, em coordenadas do recorte (para o SVG)
TEXTOS = {"ia": (565.5 - X0, 478 - Y0, 547 - Y0), "humano": (1100 - X0, 480 - Y0, 549 - Y0)}
faces = {n: dict(left=round((fx - RAIO - X0) / W * 100, 3), top=round((fy - RAIO - Y0) / H * 100, 3),
              width=round((2 * RAIO + 1) / W * 100, 3), height=round((2 * RAIO + 1) / H * 100, 3)) for n, (fx, fy) in FACES.items()}
print("GEOMETRIA", dict(W=W, H=H, botao_altura=round(CORTE / H * 100, 3), botoes=geo, textos=TEXTOS, faces=faces))
