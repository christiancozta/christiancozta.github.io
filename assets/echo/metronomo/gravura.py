"""Metrônomo do ECHO (05/12/2026): prepara a gravura em camadas para o ARCO.

A fonte (metronomo-gravura-fonte.webp) é a gravura completa, com a haste
inclinada e os algarismos da escala. O desenho não muda; só se separa:

  metronomo-corpo.webp  o metrônomo sem a haste e sem os algarismos da escala
                        (o ARCO escreve a escala em romanos, em SVG), com o
                        eixo no âmbar do ECHO, chapado
  metronomo-haste.webp  a haste em pé, no âmbar do ECHO, chapado, com o peso
                        na marca 60 (LX): a haste bate a 60 por minuto, o
                        andamento que o próprio peso marca na escala
  metronomo-eixo.webp   a tampa do eixo, que cobre o pé da haste

A haste gira em torno do eixo (assets/arco/js/arco-metronomo.js). O que a haste
cobria no corpo é refeito pelo lado oposto, porque o metrônomo é simétrico.
As medidas que o CSS e o SVG usam estão em GEOMETRIA, impressa ao fim.

Uso, na raiz do repositório:  python3 assets/echo/metronomo/gravura.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

PASTA = Path(__file__).resolve().parent
fonte = np.asarray(Image.open(PASTA / "metronomo-gravura-fonte.webp").convert("RGBA")).astype(np.float32)
H, W = fonte.shape[:2]

AMBAR = np.array([255, 182, 39], np.float32)   # #FFB627, o âmbar do ECHO
TINTA = np.array([22, 20, 20], np.float32)
PIVO = (542.0, 1075.3)       # centro da tampa do eixo, em px da gravura
TAMPA_R = 23                 # tampa do eixo, com o contorno
ANEL_R = 66                  # o anel externo do eixo cabe neste raio
CONTORNO = 6                 # espessura do contorno da haste
FAIXA = (499, 582)           # o vão da escala entre as duas réguas
ALGARISMOS = {               # faixa vertical de cada algarismo na fonte
    40: (269, 295), 60: (354, 380), 80: (444, 470), 100: (537, 563),
    120: (622, 647), 144: (705, 730), 168: (783, 809), 200: (866, 891),
}
ROMANOS = {40: "XL", 60: "LX", 80: "LXXX", 100: "C", 120: "CXX",
           144: "CXLIV", 168: "CLXVIII", 200: "CC"}


def disco(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def luminancia(rgb):
    return (0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]) / 255


def mascara_ambar(img):
    rgb = img[..., :3] / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.maximum(mx - mn, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    return (sat > 0.45) & (hue > 25) & (hue < 60) & (mx > 0.45) & (img[..., 3] > 128)


def chapa(img, dentro):
    """Dentro da silhueta, o âmbar vira campo liso; os traços escuros ficam."""
    lum = luminancia(img[..., :3])
    tinta = np.clip((0.40 - lum) / 0.25, 0, 1)[..., None]
    plano = AMBAR * (1 - tinta) + img[..., :3] * tinta
    img[..., :3] = np.where(dentro[..., None], plano, img[..., :3])


yy, xx = np.mgrid[0:H, 0:W]
dist = np.hypot(xx - PIVO[0], yy - PIVO[1])

# 1) a haste: o âmbar que não pertence ao eixo (anéis e tampa ficam no corpo)
ambar = mascara_ambar(fonte)
rotulos, n = ndi.label(ambar)
eixo = np.zeros_like(ambar)
for i, fatia in enumerate(ndi.find_objects(rotulos), start=1):
    comp = rotulos[fatia] == i
    if dist[fatia][comp].max() < ANEL_R:
        eixo[fatia] |= comp
vara = ambar & ~eixo
silhueta = ndi.binary_fill_holes(ndi.binary_closing(vara, disco(6)))
fora = ndi.distance_transform_edt(~silhueta)
haste_m = fora <= CONTORNO + 0.5
buraco = ndi.binary_dilation(haste_m, disco(2))

# 2) o corpo: o que a haste cobria é refeito.
#    - a metade direita da janela (escala, painel e trilho) passa a ser o
#      espelho da esquerda, linha a linha: a régua casa com a régua (eixo da
#      escala, x = 540,5) e a borda externa com a borda externa. Os dois
#      trilhos não têm as mesmas faixas; remendar só o vão deixava costura.
#    - a placa do eixo, em anéis concêntricos, é refeita no mesmo raio.
corpo = fonte.copy()
PLACA_R = 98
resto = buraco.copy()
J0, J1 = 205, 1117                     # a janela: do contorno do topo ao da base
PARAFUSO = (638.5, 1068.9)             # o parafuso direito da placa fica como está


def amostra(xf, yf):
    """Lê a fonte em coordenadas fracionárias (bilinear)."""
    xf = np.asarray(xf, np.float32).ravel()
    yf = np.asarray(yf, np.float32).ravel()
    saida = np.empty((len(xf), 4), np.float32)
    for i in range(0, len(xf), 30000):       # o remap aceita até 32767 linhas
        mx = xf[i:i + 30000].reshape(-1, 1)
        my = yf[i:i + 30000].reshape(-1, 1)
        v = cv2.remap(fonte, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        saida[i:i + 30000] = v.reshape(-1, 4)
    return saida


# bordas externas do corpo, retas: a esquerda medida em cada linha; a direita
# ajustada nas linhas que a haste não toca
opaco_f = fonte[..., 3] > 128
linhas_e = np.arange(240, 1100)
borda_e = np.array([np.nonzero(opaco_f[y])[0].min() for y in linhas_e], float)
ce = np.polyfit(linhas_e, borda_e, 1)
livres = np.r_[np.arange(240, 290), np.arange(640, 1090)]
borda_d = np.array([np.nonzero(opaco_f[y])[0].max() for y in livres], float)
cd = np.polyfit(livres, borda_d, 1)
RE_E, RE_D = 469.0, 612.0              # bordas externas das réguas


def origem_x(x, y):
    """Ponto da metade esquerda que vai para (x, y) na direita. O eixo de
    dentro é o da escala (540,5) e, abaixo dela, o do eixo da haste (542),
    para que os arcos da placa casem."""
    eixo_in = np.interp(y, [975, 990], [540.5, PIVO[0]])
    xe, xd = np.polyval(ce, y), np.polyval(cd, y)
    re_e = 2 * eixo_in - RE_D
    dentro = 2 * eixo_in - x
    no_painel = re_e - (x - RE_D) * (re_e - xe) / (xd - RE_D)
    return np.where(x <= RE_D, dentro, no_painel)


parafuso = np.hypot(xx - PARAFUSO[0], yy - PARAFUSO[1]) < 22
janela = (yy >= J0) & (yy <= J1) & (xx > 540) & (dist >= PLACA_R + 2) & ~parafuso
ys, xs = np.nonzero(janela)
corpo[ys, xs] = amostra(origem_x(xs.astype(float), ys.astype(float)), ys.astype(float))
resto[ys, xs] = False

placa = buraco & (dist < PLACA_R + 2)

# placa do eixo: anéis concêntricos. Em cada raio, o vão recebe a mistura dos
# dois pontos livres que o ladeiam no mesmo raio, conforme a posição angular
ys, xs = np.nonzero(placa)
ang = np.degrees(np.arctan2(xs - PIVO[0], -(ys - PIVO[1])))
raio = dist[ys, xs]
ri = np.rint(raio).astype(int)
for rr in np.unique(ri):
    sel = ri == rr
    a0, a1 = ang[sel].min() - 3, ang[sel].max() + 3
    s = (ang[sel] - a0) / (a1 - a0)
    pe = amostra(PIVO[0] + raio[sel] * np.sin(np.radians(a0)), PIVO[1] - raio[sel] * np.cos(np.radians(a0)))
    pd = amostra(PIVO[0] + raio[sel] * np.sin(np.radians(a1)), PIVO[1] - raio[sel] * np.cos(np.radians(a1)))
    corpo[ys[sel], xs[sel]] = pe * (1 - s[:, None]) + pd * s[:, None]
resto &= ~placa
if resto.any():
    m8 = resto.astype(np.uint8) * 255
    rgb8 = np.clip(corpo[..., :3], 0, 255).astype(np.uint8)
    corpo[..., :3] = cv2.inpaint(rgb8, m8, 5, cv2.INPAINT_TELEA).astype(np.float32)
    a8 = np.clip(corpo[..., 3], 0, 255).astype(np.uint8)
    corpo[..., 3] = cv2.inpaint(a8, m8, 5, cv2.INPAINT_TELEA).astype(np.float32)

# 3) a escala sem algarismos: o vão entre as réguas recebe o papel liso da
#    própria faixa, tirado das linhas limpas logo acima de cada algarismo
x0, x1 = FAIXA
for y0, y1 in ALGARISMOS.values():
    amostra = corpo[y0 - 14:y0 - 4, x0:x1 + 1].copy()
    for k, y in enumerate(range(y0 - 4, y1 + 5)):
        corpo[y, x0:x1 + 1] = amostra[k % len(amostra)]

# 4) o eixo no âmbar do ECHO, chapado (inclusive o que o giro refez)
eixo_novo = mascara_ambar(corpo) & (dist < ANEL_R + 4)
chapa(corpo, ndi.binary_fill_holes(ndi.binary_closing(eixo_novo | eixo, disco(4))) & (dist < ANEL_R + 4))
corpo[..., 3] = np.where(corpo[..., 3] > 240, 255, corpo[..., 3])

# 5) a haste: campo âmbar liso com contorno de tinta, depois em pé
haste = np.zeros_like(fonte)
haste[..., :3] = fonte[..., :3]
chapa(haste, silhueta)
anel = haste_m & ~silhueta
haste[anel, :3] = TINTA
haste[..., 3] = np.clip(CONTORNO + 1.0 - fora, 0, 1) * 255
haste[~haste_m, :3] = TINTA

# a inclinação da vara, pela reta que passa pelos seus pixels (abaixo do peso)
pts = np.argwhere(vara & (yy > 640) & (yy < 990))[:, ::-1].astype(np.float64)
c = pts.mean(0)
_, _, vt = np.linalg.svd(pts - c)
d = vt[0] if vt[0][1] < 0 else -vt[0]
INCLINACAO = float(np.degrees(np.arctan2(d[0], -d[1])))   # horário, a partir da vertical

img = Image.fromarray(np.clip(haste, 0, 255).astype(np.uint8), "RGBA")
img = img.rotate(INCLINACAO, resample=Image.BICUBIC, center=PIVO)
haste = np.asarray(img).astype(np.float32).copy()

# a vara em pé, centrada no eixo
opaco = haste[..., 3] > 128
larg = opaco.sum(1)
ref_y = 940
cols = np.nonzero(opaco[ref_y])[0]
desvio = int(round(PIVO[0] - (cols.min() + cols.max()) / 2))
haste = np.roll(haste, desvio, axis=1)
opaco = haste[..., 3] > 128
larg = opaco.sum(1)
vara_l = int(np.median(larg[ref_y - 40:ref_y + 40]))

# o peso: as linhas em que a haste se alarga
linhas = np.nonzero(larg > vara_l + 20)[0]
linhas = linhas[linhas < PIVO[1] - ANEL_R]
p0, p1 = int(linhas.min()) - 2, int(linhas.max()) + 2
peso = haste[p0:p1 + 1].copy()
corte = haste[ref_y].copy()
haste[p0:p1 + 1] = corte
# o peso desce ou sobe até a marca 60: a borda de cima lê o andamento
y60 = int(round(sum(ALGARISMOS[60]) / 2))
destino = haste[y60:y60 + len(peso)]
alfa = peso[..., 3:4] / 255
destino[..., :3] = peso[..., :3] * alfa + destino[..., :3] * (1 - alfa)
destino[..., 3] = peso[..., 3] + destino[..., 3] * (1 - alfa[..., 0])

# o pé da vara chega ao centro do eixo, sob a tampa
ponta_baixa = int(PIVO[1] - ANEL_R + 8)
for y in range(ponta_baixa - 30, int(PIVO[1]) + 1):
    haste[y] = corte

# 6) a tampa do eixo, recortada do corpo
tampa = corpo.copy()
borda = np.clip(TAMPA_R + 0.5 - dist, 0, 1)
tampa[..., 3] = tampa[..., 3] * borda


def salva(arr, nome, caixa=None, qualidade=90):
    a = np.clip(arr, 0, 255).astype(np.uint8)
    if caixa is None:
        ys_, xs_ = np.nonzero(a[..., 3] > 0)
        caixa = (int(xs_.min()), int(ys_.min()), int(xs_.max()) + 1, int(ys_.max()) + 1)
    x0_, y0_, x1_, y1_ = caixa
    Image.fromarray(a[y0_:y1_, x0_:x1_], "RGBA").save(PASTA / nome, quality=qualidade, alpha_quality=100, method=6)
    return caixa


caixa_corpo = salva(corpo, "metronomo-corpo.webp", (0, 0, W, H), qualidade=82)
caixa_haste = salva(haste, "metronomo-haste.webp")
caixa_tampa = salva(tampa, "metronomo-eixo.webp")

GEOMETRIA = {
    "gravura": (W, H),
    "eixo": PIVO,
    "inclinacao_graus": round(INCLINACAO, 2),
    "haste": caixa_haste,
    "tampa": caixa_tampa,
    "peso_no_60": (p0, p1, y60),
    "escala": {ROMANOS[k]: round(sum(v) / 2, 1) for k, v in ALGARISMOS.items()},
    "escala_x": round((FAIXA[0] + FAIXA[1]) / 2, 2),
}
for k, v in GEOMETRIA.items():
    print(f"{k}: {v}")
