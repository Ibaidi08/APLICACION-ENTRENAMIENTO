# Parte un dibujo de dos posiciones (izquierda inicial, derecha final) en dos imágenes webp.
# Uso: python3 scripts/ilustracion.py imagen.png nombre-del-archivo
import sys
from PIL import Image
src, nombre = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
w, h = im.size
for i, caja in enumerate([(0, 0, w // 2, h), (w // 2, 0, w, h)]):
    p = im.crop(caja)
    p.thumbnail((700, 900))
    p.save(f'public/ejercicios-ia/{nombre}-{i}.webp', quality=82, method=6)
print('ok', nombre)
