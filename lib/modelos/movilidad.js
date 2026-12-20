// Movilidad, estiramientos y foam roller.
import { T, H, CA, tablon, PIE, PIE_FRENTE } from './base.js';

const ESTERILLA = { t: 'esterilla', x: 16, w: 208 };
const CUADRUPEDIA = { cadera: [80, 150], tronco: 90, pieN: [44, 196], pieF: [46, 196], puntaPie: 175, rodilla: [0.2, 1], manoN: [129, 200], manoF: [131, 200], codo: [-0.3, 1] };
const SUP = { cadera: [80, 192], tronco: 90, supino: true };
const MANOS_CADERA = { manoN: CA(9, -7), manoF: CA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } };
const MANOS_CADERA_F = { manoN: CA(-16, -2), manoF: CA(16, -2), codo: [1, 0] };
const circulo = (n, r, fase = 0) => Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n + fase; return [r * Math.sin(a), -r * Math.cos(a)]; });

export const MOVILIDAD = {
  'Estiramiento "el mejor del mundo"': {
    musc: ['isquios', 'gluteo', 'espalda'], mat: [ESTERILLA], tramo: 1200,
    k: [
      { cadera: [100, 168], tronco: 60, pieN: [150, T], pieF: [40, 190], puntaPieF: 55, manoN: [140, 200], manoF: [142, 200], codo: [-0.3, 1] },
      { cadera: [100, 168], tronco: 56, pieN: [150, T], pieF: [40, 190], puntaPieF: 55, manoN: H(-2, -55), manoF: [142, 200], codoN: [0, -1], codoF: [-0.3, 1] },
    ],
  },
  'Gato-camello': {
    musc: ['espalda', 'lumbar'], mat: [ESTERILLA], tramo: 1300,
    k: [{ ...CUADRUPEDIA, curva: 11, cabeza: 24 }, { ...CUADRUPEDIA, curva: -8, cabeza: -22 }],
  },
  'Postura del niño': {
    musc: ['lumbar', 'espalda'], mat: [ESTERILLA], tramo: 1600,
    k: [
      { cadera: [66, 182], tronco: 100, curva: 6, cabeza: 6, pieN: [60, 197], pieF: [62, 197], puntaPie: 180, rodilla: [1, 0.3], manoN: [178, 198], manoF: [180, 198], codo: [0, 1] },
      { cadera: [62, 185], tronco: 102, curva: 7, cabeza: 6, pieN: [60, 197], pieF: [62, 197], puntaPie: 180, rodilla: [1, 0.3], manoN: [178, 198], manoF: [180, 198], codo: [0, 1] },
    ],
  },
  'Estiramiento de flexor de cadera de rodillas': {
    musc: ['cuadriceps'], mat: [ESTERILLA], tramo: 1300,
    k: [
      { cadera: [96, 158], tronco: 0, pieN: [150, T], pieF: [52, 197], puntaPieF: 180, rodillaF: [0.4, 1], ...MANOS_CADERA },
      { cadera: [110, 161], tronco: -5, pieN: [150, T], pieF: [52, 197], puntaPieF: 180, rodillaF: [0.4, 1], ...MANOS_CADERA },
    ],
  },
  'Isquios 90/90': {
    musc: ['isquios'], mat: [ESTERILLA], tramo: 1300,
    k: [
      { ...SUP, pieN: CA(-42, -42), rodillaN: [0.6, -1], pieF: CA(-84, 2), rodillaF: [0, -1], puntaPie: 0, manoN: CA(4, -36), manoF: CA(6, -36), codo: [1, 0] },
      { ...SUP, pieN: CA(-6, -83), rodillaN: [0.6, -1], puntaPieN: -80, pieF: CA(-84, 2), rodillaF: [0, -1], manoN: CA(4, -36), manoF: CA(6, -36), codo: [1, 0] },
    ],
  },
  'Gusano (inchworm)': {
    musc: ['isquios', 'hombro', 'abdomen'], mat: [ESTERILLA], tramo: 1100,
    k: [
      { cadera: [60, 114], tronco: 2, pieN: [61, T], pieF: [64, T], manoN: H(1, 55.5), manoF: H(3, 55.5), codo: [-0.3, 1] },
      { cadera: [54, 112], tronco: 158, curva: 6, pieN: [61, T], pieF: [64, T], manoN: [80, 200], manoF: [82, 200], codo: [0, 1] },
      { ...tablon(145, { tob: [61, 191], manoX: 186 }), codo: [-1, -0.6] },
    ],
  },
  'Círculos de cadera a cuatro patas': {
    musc: ['gluteo'], mat: [ESTERILLA], bucle: true, tramo: 400,
    k: [{ ...CUADRUPEDIA }, { ...CUADRUPEDIA, pieN: [72, 168] }, { ...CUADRUPEDIA, pieN: [36, 140], rodillaN: [0, 1] }, { ...CUADRUPEDIA, pieN: [28, 172] }],
  },
  'Círculos de cadera de pie': {
    vista: 'frente', musc: ['gluteo', 'abdomen'], bucle: true, tramo: 400,
    k: [
      { ...PIE_FRENTE, cadera: [110, 116], tronco: 4, pieN: [104, T], pieF: [136, T], ...MANOS_CADERA_F },
      { ...PIE_FRENTE, cadera: [120, 112], tronco: 0, pieN: [104, T], pieF: [136, T], ...MANOS_CADERA_F },
      { ...PIE_FRENTE, cadera: [130, 116], tronco: -4, pieN: [104, T], pieF: [136, T], ...MANOS_CADERA_F },
      { ...PIE_FRENTE, cadera: [120, 119], tronco: 0, pieN: [104, T], pieF: [136, T], ...MANOS_CADERA_F },
    ],
  },
  'Círculos de brazos': {
    musc: ['hombro'], bucle: true, tramo: 160, lineal: true,
    k: circulo(10, 54).map(([x, y], i) => { const [x2, y2] = circulo(10, 54, Math.PI)[i]; return { ...PIE, tronco: 0, manoN: H(x, y), manoF: H(x2, y2), codo: [-0.3, 1] }; }),
  },
  'Círculos de hombros': {
    musc: ['hombro'], bucle: true, tramo: 300,
    k: [[0, 0], [5, 4], [7, 0], [3, -4]].map(([e, dx]) => ({ ...PIE, tronco: 0, encoger: e, manoN: H(1 + dx, 55.5 - e), manoF: H(3 + dx, 55.5 - e) })),
  },
  'Círculos de tobillo': {
    musc: ['gemelo'], bucle: true, tramo: 350,
    k: [0, 35, 10, -35].map((a) => ({ ...PIE, tronco: 0, pieN: [138, 186], rodillaN: [1, 0], puntaPieN: a, ...MANOS_CADERA })),
  },
  'Rotación de tronco': {
    vista: 'frente', musc: ['abdomen'], mat: [{ t: 'fitball', p: [120, 176], r: 29 }], tramo: 900,
    k: [
      { cadera: [120, 140], tronco: -6, pieN: [88, T], pieF: [152, T], rodilla: [1, -0.4], manoN: H(-52, 8), manoF: H(-40, 8), codo: [1, 0.3] },
      { cadera: [120, 140], tronco: 6, pieN: [88, T], pieF: [152, T], rodilla: [1, -0.4], manoN: H(40, 8), manoF: H(52, 8), codo: [1, 0.3] },
    ],
  },
  'Estiramiento de columna': {
    vista: 'frente', musc: ['espalda', 'abdomen'], tramo: 1300,
    k: [
      { ...PIE_FRENTE, tronco: -12, pieN: [106, T], pieF: [134, T], manoN: H(-10, -55), manoF: H(10, -55), codo: [1, 0] },
      { ...PIE_FRENTE, tronco: 12, pieN: [106, T], pieF: [134, T], manoN: H(-10, -55), manoF: H(10, -55), codo: [1, 0] },
    ],
  },
  'Piramidal con foam roller': {
    musc: ['gluteo'], mat: [ESTERILLA, { t: 'rodillo', p: [84, 192], r: 9 }], tramo: 1100,
    k: [
      { cadera: [80, 176], tronco: -32, pieN: [128, 150], rodillaN: [1, -0.6], puntaPieN: 10, pieF: [140, T], rodillaF: [1, -0.4], manoN: [42, 200], manoF: [44, 200], codo: [0.3, 1] },
      { cadera: [94, 176], tronco: -28, pieN: [140, 150], rodillaN: [1, -0.6], puntaPieN: 10, pieF: [150, T], rodillaF: [1, -0.4], manoN: [56, 200], manoF: [58, 200], codo: [0.3, 1] },
    ],
  },
  'Cuádriceps con foam roller': {
    musc: ['cuadriceps'], mat: [ESTERILLA, { t: 'rodillo', p: [100, 192], r: 9 }], tramo: 1100,
    k: [
      { cadera: [108, 172], tronco: 78, pieN: [26, 186], pieF: [28, 186], puntaPie: 180, manoN: [176, 200], manoF: [178, 200], codo: [-0.2, 1] },
      { cadera: [128, 170], tronco: 80, pieN: [46, 184], pieF: [48, 184], puntaPie: 180, manoN: [196, 200], manoF: [198, 200], codo: [-0.2, 1] },
    ],
  },
  'Cintilla iliotibial con foam roller': {
    vista: 'frente', musc: ['abductores'], mat: [ESTERILLA, { t: 'rodillo', p: [100, 192], r: 9 }], tramo: 1100,
    k: [
      { cadera: [132, 170], tronco: 74, pieN: [52, 192], pieF: [86, 198], rodillaF: [0, -1], manoN: [168, 200], escN: { antebrazo: 0.3 }, codoN: [0, 1], manoF: [150, 198], codoF: [0, -1] },
      { cadera: [116, 176], tronco: 74, pieN: [36, 194], pieF: [72, 198], rodillaF: [0, -1], manoN: [152, 200], escN: { antebrazo: 0.3 }, codoN: [0, 1], manoF: [136, 198], codoF: [0, -1] },
    ],
  },
  'Gemelos con foam roller': {
    musc: ['gemelo'], mat: [ESTERILLA, { t: 'rodillo', p: [134, 194], r: 8 }], tramo: 1100,
    k: [
      { cadera: [72, 184], tronco: -42, pieN: [156, 184], pieF: [158, 184], puntaPie: -70, rodilla: [0, -1], manoN: [42, 200], manoF: [44, 200], codo: [0.3, 1] },
      { cadera: [58, 184], tronco: -42, pieN: [142, 184], pieF: [144, 184], puntaPie: -70, rodilla: [0, -1], manoN: [28, 200], manoF: [30, 200], codo: [0.3, 1] },
    ],
  },
  'Dorsal con foam roller': {
    vista: 'frente', musc: ['espalda'], mat: [ESTERILLA, { t: 'rodillo', p: [152, 192], r: 9 }], tramo: 1100,
    k: [
      { cadera: [104, 186], tronco: 84, pieN: [22, 198], pieF: [30, 196], manoN: H(48, 6), manoF: [128, 198], codoN: [0, -1], codoF: [0, -1] },
      { cadera: [114, 186], tronco: 84, pieN: [32, 198], pieF: [40, 196], manoN: H(48, 6), manoF: [138, 198], codoN: [0, -1], codoF: [0, -1] },
    ],
  },
  'Estiramiento de gemelo de pie': {
    musc: ['gemelo'], mat: [{ t: 'pared', x: 200 }], tramo: 1300,
    k: [
      { cadera: [118, 120], tronco: 26, pieN: [150, T], pieF: [72, T], manoN: [198, 100], manoF: [198, 104], codo: [-0.3, 1] },
      { cadera: [128, 124], tronco: 30, pieN: [150, T], pieF: [72, T], manoN: [198, 100], manoF: [198, 104], codo: [-0.3, 1] },
    ],
  },
  'Estiramiento del corredor': {
    musc: ['isquios', 'cuadriceps'], mat: [ESTERILLA], tramo: 1300,
    k: [
      { cadera: [98, 166], tronco: 62, pieN: [150, T], pieF: [36, 190], puntaPieF: 55, manoN: [158, 200], manoF: [160, 200], codo: [-0.3, 1] },
      { cadera: [104, 172], tronco: 64, pieN: [150, T], pieF: [36, 190], puntaPieF: 55, manoN: [158, 200], manoF: [160, 200], codo: [-0.3, 1] },
    ],
  },
  'Estiramiento de aductores': {
    vista: 'frente', musc: ['aductores'], tramo: 1300,
    k: [
      { cadera: [120, 124], tronco: 0, pieN: [72, T], pieF: [168, T], rodilla: [1, -0.2], manoN: CA(-24, 10), manoF: CA(24, 10), codo: [1, 0] },
      { cadera: [98, 144], tronco: 6, pieN: [72, T], pieF: [168, T], rodilla: [1, -0.2], manoN: CA(-20, 14), manoF: CA(14, 6), codo: [1, 0] },
    ],
  },
  'Estiramiento de espalda alta': {
    musc: ['espalda'], tramo: 1300,
    k: [
      { ...PIE, tronco: 0, manoN: H(52, 4), manoF: H(54, 4), codo: [0, 1] },
      { ...PIE, tronco: 6, curva: 10, cabeza: 18, manoN: H(56, 10), manoF: H(58, 10), codo: [0, 1] },
    ],
  },
};
