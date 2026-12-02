"""Foróptero do CERNE (02/12/2026): prepara a nova gravura para o ARCO.

A fonte (foroptero-gravura-fonte.webp) é a gravura completa, com o texto
desenhado na janela esquerda e o olho desenhado na direita. O desenho não muda;
só se limpa:

  foroptero-lentes.webp  o foróptero sem fundo, com a janela esquerda em papel
                         (o ARCO escreve nela os trechos, que alternam) e a
                         direita em azul (a pele do olho, que o ARCO desenha em
                         SVG e faz piscar)

As medidas das janelas, em fração do recorte, saem impressas ao fim: são as
que cerne-lentes.css usa para pousar .cl__jan sobre a gravura.

Uso, na raiz do repositório:  python3 assets/cerne/fonte/gravura.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

PASTA = Path(__file__).resolve().parent.parent / "img"
im = np.asarray(Image.open(PASTA / "foroptero-gravura-fonte.webp").convert("RGB")).astype(np.float32)

# recorte: o foróptero com 6 px de folga
X0, Y0, X1, Y1 = 83, 15, 1363, 1061
PAPEL = (252, 252, 252)
AZUL = (35, 83, 244)          # #2353F4, o mesmo de .cl__jan--d

# 1) janelas: o disco dentro do filete preto (logo dentro do trilho quadriculado)
JANELAS = {"e": ((535.8, 532.0), PAPEL), "d": ((909.7, 531.8), AZUL)}
RAIO = 102.5                  # pousa sobre o filete; o CSS usa 101, por dentro dele
H0, W0, _ = im.shape
yy, xx = np.mgrid[0:H0, 0:W0].astype(np.float32)
for (cx, cy), cor in JANELAS.values():
    a = np.clip(RAIO - np.hypot(xx - cx, yy - cy) + .5, 0, 1)[..., None]
    im = im * (1 - a) + np.array(cor, np.float32) * a

im = im[Y0:Y1, X0:X1]
H, W, _ = im.shape
L = im.mean(axis=2)

# 2) fundo transparente: o claro que toca a borda da imagem (as janelas, fechadas
#    pelo aro, ficam)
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

rgba = np.dstack([rgb, alfa * 255]).clip(0, 255).astype(np.uint8)
Image.fromarray(rgba, "RGBA").save(PASTA / "foroptero-lentes.webp", "WEBP", quality=90, alpha_quality=100, method=6)

# 3) geometria para o CSS (frações do recorte, em %)
R_CSS = 101
print(f"recorte {W} x {H}  (aspect-ratio {W} / {H})")
for lado, ((cx, cy), _) in JANELAS.items():
    print(f".cl__jan--{lado}: left {100 * (cx - X0 - R_CSS) / W:.2f}%  "
          f"top {100 * (cy - Y0 - R_CSS) / H:.2f}%  width {100 * 2 * R_CSS / W:.2f}%")
