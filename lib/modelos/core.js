// Core: planchas, abdominales, anti-rotación.
import { T, H, CA, CB, tablon, PIE, PIE_FRENTE } from './base.js';

// Boca arriba en el suelo, cabeza a la derecha. Hombro en (129, 192).
const SUP = { cadera: [80, 192], tronco: 90, supino: true };
// Boca abajo en el suelo, cabeza a la derecha.
const PRONO = { cadera: [80, 193], tronco: 90, cabeza: -6 };
const ESTERILLA = { t: 'esterilla', x: 20, w: 200 };
const plancha = (dy = 0) => ({ ...tablon(170 + dy, { manoX: 181, manoY: 200 }), codo: [-0.2, 1] });

export const CORE = {
  'Plancha frontal': { musc: ['abdomen', 'hombro'], mat: [ESTERILLA], tramo: 1600, pausa: 200, k: [plancha(0), plancha(-3)] },
  'Plancha lateral': {
    vista: 'frente', musc: ['abdomen'], mat: [ESTERILLA], tramo: 1400,
    k: [
      { cadera: [121, 177], tronco: 75, pieN: [38, 200], pieF: [42, 193], manoN: [192, 200], codoN: [1, 1], manoF: H(4, -56), codoF: [0, -1] },
      { cadera: [119, 186], tronco: 70, pieN: [38, 200], pieF: [42, 193], manoN: [192, 200], codoN: [1, 1], manoF: H(4, -56), codoF: [0, -1] },
    ],
  },
  'Dead bug': {
    musc: ['abdomen'], mat: [ESTERILLA],
    k: [
      { ...SUP, pieN: CA(-42, -42), pieF: CA(-40, -42), rodilla: [0.6, -1], puntaPie: 0, manoN: H(1, -55), manoF: H(3, -55), codo: [0, -1] },
      { ...SUP, pieN: CA(-42, -42), pieF: CA(-82, -12), rodillaN: [0.6, -1], rodillaF: [0, -1], puntaPie: 0, manoN: H(54, -10), manoF: H(3, -55), codo: [0, -1] },
    ],
  },
  'Giro ruso': {
    vista: 'frente', musc: ['abdomen'], mat: [ESTERILLA, { t: 'balon', r: 10 }], tramo: 700,
    k: [
      { cadera: [120, 178], tronco: -8, esc: { muslo: 0.35, pierna: 0.8 }, pieN: [104, 186], pieF: [136, 186], rodilla: [0.6, -1], manoN: H(-34, 34), manoF: H(-22, 34), codo: [1, 0.6] },
      { cadera: [120, 178], tronco: 8, esc: { muslo: 0.35, pierna: 0.8 }, pieN: [104, 186], pieF: [136, 186], rodilla: [0.6, -1], manoN: H(22, 34), manoF: H(34, 34), codo: [1, 0.6] },
    ],
  },
  'Elevación de piernas colgado': {
    musc: ['abdomen', 'cuadriceps'], mat: [{ t: 'barraFija', p: [120, 8] }],
    k: [
      { cadera: [120, 110], tronco: -2, pieN: [119, 194], pieF: [121, 194], puntaPie: 40, manoN: [119, 8], manoF: [121, 8], codo: [0.3, 1] },
      { cadera: [124, 110], tronco: -14, pieN: [206, 104], pieF: [208, 104], puntaPie: -40, manoN: [119, 8], manoF: [121, 8], codo: [0.3, 1] },
    ],
  },
  'Crunch inverso': {
    musc: ['abdomen'], mat: [ESTERILLA],
    k: [
      { ...SUP, pieN: CA(-42, -42), pieF: CA(-40, -42), rodilla: [0.6, -1], manoN: CA(10, 9), manoF: CA(14, 9), codo: [0, 1] },
      { ...SUP, cadera: [88, 184], tronco: 100, curva: 6, pieN: CA(4, -64), pieF: CA(6, -64), rodilla: [1, -1], manoN: CA(4, 14), manoF: CA(8, 14), codo: [0, 1] },
    ],
  },
  'Crunch abdominal': {
    musc: ['abdomen'], mat: [ESTERILLA],
    k: [
      { ...SUP, cadera: [96, 192], pieN: [40, T], pieF: [44, T], rodilla: [0.2, -1], manoN: CB(-2, -10), manoF: CB(0, -10), codo: [-0.5, -1] },
      { ...SUP, cadera: [96, 192], tronco: 62, curva: 8, cabeza: -10, pieN: [40, T], pieF: [44, T], rodilla: [0.2, -1], manoN: CB(-4, -10), manoF: CB(-2, -10), codo: [-0.5, -1] },
    ],
  },
  'Tijeras (flutter kicks)': {
    musc: ['abdomen', 'cuadriceps'], mat: [ESTERILLA], bucle: true, tramo: 320,
    k: [
      { ...SUP, tronco: 84, pieN: CA(-80, -34), pieF: CA(-83, -10), puntaPie: 170, manoN: CA(4, 9), manoF: CA(8, 9), codo: [0, 1] },
      { ...SUP, tronco: 84, pieN: CA(-83, -10), pieF: CA(-80, -34), puntaPie: 170, manoN: CA(4, 9), manoF: CA(8, 9), codo: [0, 1] },
    ],
  },
  'Superman': {
    musc: ['lumbar', 'gluteo', 'espalda'], mat: [ESTERILLA],
    k: [
      { ...PRONO, pieN: CA(-84, 4), pieF: CA(-84, 4), puntaPie: 180, manoN: H(54, 6), manoF: H(54, 6), codo: [0, 1] },
      { ...PRONO, tronco: 84, curva: -6, cabeza: -12, pieN: CA(-82, -16), pieF: CA(-82, -16), puntaPie: 180, manoN: H(52, -14), manoF: H(52, -14), codo: [0, 1] },
    ],
  },
  'Rueda abdominal de rodillas': {
    musc: ['abdomen', 'hombro'], mat: [ESTERILLA, { t: 'rodillo', en: { de: 'manoN', d: [0, 1] }, r: 9 }],
    k: [
      { cadera: [80, 158], tronco: 46, curva: 6, pieN: [42, 196], pieF: [44, 196], puntaPie: 175, rodilla: [0.2, 1], manoN: [118, 192], manoF: [120, 192], codo: [0, 1] },
      { cadera: [102, 182], tronco: 84, pieN: [42, 196], pieF: [44, 196], puntaPie: 175, rodilla: [0.2, 1], manoN: [186, 192], manoF: [188, 192], codo: [0, 1] },
    ],
  },
  'Pallof press': {
    musc: ['abdomen'], mat: [{ t: 'polea', torre: [70, 40] }, { t: 'cable', anclaje: [76, 106], en: 'manoN' }],
    k: [{ ...PIE, pieN: [104, T], pieF: [120, T], cadera: [112, 118], tronco: 0, manoN: H(14, 22), manoF: H(16, 22), codo: [-1, 0.3], esc: { brazo: 0.7 } }, { ...PIE, pieN: [104, T], pieF: [120, T], cadera: [112, 118], tronco: 0, manoN: H(54, 18), manoF: H(56, 18), codo: [-1, 0.3] }],
  },
  'Leñador en polea': {
    vista: 'frente', musc: ['abdomen', 'hombro'], mat: [{ t: 'polea', torre: [10, 10] }, { t: 'cable', anclaje: [18, 18], en: 'medio' }],
    k: [
      { ...PIE_FRENTE, pieN: [100, T], pieF: [140, T], tronco: -10, manoN: H(-62, -22), manoF: H(-52, -20), codo: [1, 0.2] },
      { ...PIE_FRENTE, pieN: [100, T], pieF: [140, T], cadera: [122, 120], tronco: 12, manoN: H(32, 58), manoF: H(44, 58), codo: [1, 0.2] },
    ],
  },
  'Crunch en máquina': {
    musc: ['abdomen'], mat: [{ t: 'caja', p: [62, 170], w: 52 }, { t: 'maquina', colchones: [[[74, 164], [70, 100], 6]] }, { t: 'pad', en: H(12, 2), w: 9, h: 22 }],
    k: [{ cadera: [92, 160], tronco: -4, pieN: [134, T], pieF: [137, T], rodilla: [1, -0.3], manoN: H(8, -2), manoF: H(10, -2), codo: [1, 0.6], esc: { brazo: 0.5 } }, { cadera: [92, 160], tronco: 34, curva: 9, cabeza: 10, pieN: [134, T], pieF: [137, T], rodilla: [1, -0.3], manoN: H(8, -2), manoF: H(10, -2), codo: [1, 0.6], esc: { brazo: 0.5 } }],
  },
  'Crunch en polea': {
    musc: ['abdomen'], mat: [ESTERILLA, { t: 'polea', torre: [214, 10] }, { t: 'cable', anclaje: [206, 20], en: 'manoN' }],
    k: [
      { cadera: [112, 152], tronco: 22, pieN: [74, 196], pieF: [76, 196], puntaPie: 175, rodilla: [0.3, 1], manoN: CB(8, 8), manoF: CB(10, 8), codo: [1, 0.4], esc: { brazo: 0.6 } },
      { cadera: [106, 154], tronco: 78, curva: 10, cabeza: 14, pieN: [74, 196], pieF: [76, 196], puntaPie: 175, rodilla: [0.3, 1], manoN: CB(8, 6), manoF: CB(10, 6), codo: [1, 0.4], esc: { brazo: 0.6 } },
    ],
  },
  'Rotaciones con landmine': {
    vista: 'frente', musc: ['abdomen', 'hombro'], mat: [{ t: 'landmine', pivote: [120, 204] }], tramo: 800,
    k: [
      { ...PIE_FRENTE, pieN: [100, T], pieF: [140, T], tronco: -8, manoN: H(-48, 52), manoF: H(-40, 52), codo: [1, 0.2] },
      { ...PIE_FRENTE, pieN: [100, T], pieF: [140, T], tronco: 0, manoN: H(-6, -46), manoF: H(6, -46), codo: [1, 0.2] },
      { ...PIE_FRENTE, pieN: [100, T], pieF: [140, T], tronco: 8, manoN: H(40, 52), manoF: H(48, 52), codo: [1, 0.2] },
    ],
  },
};
