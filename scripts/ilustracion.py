# Parte un dibujo de dos posiciones (izquierda inicial, derecha final) en dos imágenes webp.
# Corta por la franja en blanco más cercana al centro, para no partir a ninguna de las dos figuras.
# Uso: python3 scripts/ilustracion.py imagen.png nombre-del-archivo
import sys
from PIL import Image
src, nombre = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
w, h = im.size
g = im.convert('L').resize((w // 2, h // 2))
px = g.load()
blanca = [all(px[x, y] > 235 for y in range(g.size[1])) for x in range(g.size[0])]
centro = g.size[0] // 2
huecos = [x for x in range(g.size[0] // 4, 3 * g.size[0] // 4) if blanca[x]]
corte = 2 * min(huecos, key=lambda x: abs(x - centro)) if huecos else w // 2
if not huecos:
    print('aviso: no hay franja en blanco; se corta por la mitad')
ancho = max(corte, w - corte)
for i, caja in enumerate([(0, 0, corte, h), (corte, 0, w, h)]):
    trozo = im.crop(caja)
    # Las dos mitades con el mismo ancho, para que la figura no cambie de tamaño al animar.
    p = Image.new('RGB', (ancho, h), (255, 255, 255))
    p.paste(trozo, ((ancho - trozo.size[0]) // 2, 0))
    p.thumbnail((700, 900))
    p.save(f'public/ejercicios-ia/{nombre}-{i}.webp', quality=82, method=6)
print('ok', nombre, 'corte en', corte, 'de', w)
