// Ayudas para escribir las posiciones de los ejercicios (ver lib/modelo.js).
// Suelo en y=205; tobillo apoyado en y=198. De lado, el muñeco mira a la derecha (+x).
import { L, TOBILLO, ik } from '../modelo.js';

export const T = TOBILLO;
export const rad = (g) => (g * Math.PI) / 180;
export const gra = (r) => (r * 180) / Math.PI;

// Objetivos relativos a una parte del cuerpo.
export const H = (dx, dy) => ({ de: 'hombro', d: [dx, dy] });
export const CA = (dx, dy) => ({ de: 'cadera', d: [dx, dy] });
export const CB = (dx, dy) => ({ de: 'cabeza', d: [dx, dy] });

// Rodilla desde el tobillo e inclinación de la tibia (grados desde la vertical, + = rodilla hacia delante).
export const rodillaDe = (tob, tibia) => [tob[0] + L.pierna * Math.sin(rad(tibia)), tob[1] - L.pierna * Math.cos(rad(tibia))];
// Cadera desde la rodilla y el muslo (grados desde la vertical, + = cadera hacia atrás).
export const caderaDe = (rod, muslo) => [rod[0] - L.muslo * Math.sin(rad(muslo)), rod[1] - L.muslo * Math.cos(rad(muslo))];
// Inclinación del tronco para que el hombro (desplazado dx) quede en la vertical de x.
export const troncoHacia = (cad, x, dx = 0) => gra(Math.asin(Math.max(-1, Math.min(1, (x - dx - cad[0]) / L.tronco))));
// Cadera y tronco cuando el hombro tiene que estar en un punto (brazos rectos hasta la barra, etc.).
export function porHombro(tob, tibia, hombro) {
  const rod = rodillaDe(tob, tibia);
  const [cad] = ik(rod, hombro, L.muslo, L.tronco, [-1, -0.2]);
  return { cadera: cad, tronco: gra(Math.atan2(hombro[0] - cad[0], cad[1] - hombro[1])) };
}
export const hombro = (cad, tronco) => [cad[0] + L.tronco * Math.sin(rad(tronco)), cad[1] - L.tronco * Math.cos(rad(tronco))];

// Brazos colgando en vertical.
export const COLG = { manoN: H(1, 55.5), manoF: H(3, 55.5), codo: [-0.3, 1] };
// De pie, relajado (de lado).
export const PIE = { cadera: [110, 114], tronco: 2, pieN: [111, T], pieF: [114, T], ...COLG };
// De pie, de frente: caderas a ±9 de la cadera central.
export const PIE_FRENTE = { cadera: [120, 114], tronco: 0, pieN: [110, T], pieF: [130, T], manoN: H(-19, 55), manoF: H(19, 55), codo: [1, 0.3] };

// Sentadilla con la carga sobre el medio pie. dx: dónde va la carga respecto al hombro (− = detrás, + = delante).
export function sentadilla(tibia, muslo, { x = 110, dx = 0, cargaX } = {}) {
  const tob = [x, T];
  const cad = caderaDe(rodillaDe(tob, tibia), muslo);
  return { cadera: cad, tronco: troncoHacia(cad, cargaX ?? x + 5, dx), pieN: tob, pieF: [x + 3, T] };
}
// Bisagra con barra o pesas en las manos, brazos rectos y la carga en vertical sobre x.
export function bisagra(tibia, manoY, { x = 108, cargaX, delante = 3 } = {}) {
  const cx = cargaX ?? x + 5;
  const mano = [cx, manoY];
  const hom = [cx + delante, manoY - Math.sqrt(56 * 56 - delante * delante) + 0.5];
  return { ...porHombro([x, T], tibia, hom), pieN: [x, T], pieF: [x + 3, T], manoN: mano, manoF: [mano[0] + 2, mano[1]], codo: [-0.3, 1] };
}
// Cuerpo recto apoyado en las puntas de los pies (flexiones, plancha): hombro a la altura hombroY.
export function tablon(hombroY, { tob = [24, 187.5], manoX = 150, manoY = 200, puntaPie = 62 } = {}) {
  const largo = L.pierna + L.muslo + L.tronco;
  const dy = hombroY - tob[1];
  const dx = Math.sqrt(Math.max(0, largo * largo - dy * dy));
  const t = (L.pierna + L.muslo) / largo;
  const cad = [tob[0] + dx * t, tob[1] + dy * t];
  return { cadera: cad, tronco: gra(Math.atan2(dx, -dy)), pieN: tob, pieF: [tob[0] + 2, tob[1]], puntaPie, manoN: [manoX, manoY], manoF: [manoX + 2, manoY] };
}
// Copia una posición cambiando algunos valores.
export const con = (p, cambios) => ({ ...p, ...cambios });
// Mueve una posición entera (cadera, pies y manos absolutos).
export function mover(p, dx, dy) {
  const m = (v) => (Array.isArray(v) ? [v[0] + dx, v[1] + dy] : v);
  return { ...p, cadera: m(p.cadera), pieN: m(p.pieN), pieF: m(p.pieF), manoN: m(p.manoN), manoF: m(p.manoF) };
}
