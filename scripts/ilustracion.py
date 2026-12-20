# Parte un dibujo de dos posiciones (izquierda inicial, derecha final) en dos imágenes webp
# alineadas: lo que toca el suelo (pies, banco, máquina) queda en el mismo sitio en las dos,
# así al animar solo se mueve el cuerpo.
# Uso: python3 scripts/ilustracion.py imagen.png nombre-del-archivo
import sys
import numpy as np
from PIL import Image

src, nombre = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
w, h = im.size

# 1. Cortar por la franja en blanco más cercana al centro.
g = np.asarray(im.convert('L'))
blanca = (g > 235).all(axis=0)
huecos = [x for x in range(w // 4, 3 * w // 4) if blanca[x]]
corte = min(huecos, key=lambda x: abs(x - w // 2)) if huecos else w // 2
mitades = [im.crop((0, 0, corte, h)), im.crop((corte, 0, w, h))]

# 2. Desplazamiento que mejor superpone lo que no se mueve: correlación de las dos siluetas,
#    dando mucho más peso a la parte de abajo (pies, banco, patas de la máquina).
def silueta(p):
    m = np.asarray(p.convert('L')) < 225
    ys, xs = np.nonzero(m)
    return m, (xs.min(), ys.min(), xs.max(), ys.max())

m0, c0 = silueta(mitades[0])
m1, c1 = silueta(mitades[1])
k = 4  # se calcula a 1/4 de tamaño
def reducir(m):
    hh, ww = m.shape[0] // k, m.shape[1] // k
    r = m[:hh * k, :ww * k].reshape(hh, k, ww, k).mean(axis=(1, 3))
    peso = (np.arange(hh)[:, None] / hh) ** 6
    return r * peso
r0, r1 = reducir(m0), reducir(m1)
H2 = r0.shape[0] + r1.shape[0]; W2 = r0.shape[1] + r1.shape[1]
F = np.fft.rfft2(r0, (H2, W2)) * np.conj(np.fft.rfft2(r1, (H2, W2)))
cc = np.fft.irfft2(F, (H2, W2))
lim = 12  # poco margen vertical: el suelo está a la misma altura
for yy in range(H2):
    d = yy if yy < H2 // 2 else yy - H2
    if abs(d) > lim: cc[yy, :] = -1
iy, ix = np.unravel_index(np.argmax(cc), cc.shape)
dy = (iy if iy < H2 // 2 else iy - H2) * k
dx = (ix if ix < W2 // 2 else ix - W2) * k

# 3. Lienzo común que contiene las dos figuras ya alineadas, con algo de margen.
x0 = min(c0[0], c1[0] + dx); y0 = min(c0[1], c1[1] + dy)
x1 = max(c0[2], c1[2] + dx); y1 = max(c0[3], c1[3] + dy)
mx = 0.06 * (x1 - x0); my = 0.05 * (y1 - y0)
x0 -= mx; y0 -= my; x1 += mx; y1 += my
W, H = int(round(x1 - x0)), int(round(y1 - y0))
for i, (p, ox, oy) in enumerate([(mitades[0], 0, 0), (mitades[1], dx, dy)]):
    lienzo = Image.new('RGB', (W, H), (255, 255, 255))
    lienzo.paste(p, (int(round(ox - x0)), int(round(oy - y0))))
    lienzo.thumbnail((800, 800))
    lienzo.save(f'public/ejercicios-ia/{nombre}-{i}.webp', quality=82, method=6)
print('ok', nombre, 'corte', corte, 'desplazamiento', round(dx), round(dy), 'tamaño', W, H)
