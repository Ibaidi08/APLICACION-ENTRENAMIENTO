// Tirón: dominadas, jalones, remos, pájaros y bíceps.
import { T, H, CA, PIE, PIE_FRENTE, con } from './base.js';

const BARRA_Y = 12;
const colgado = (extra = {}) => ({ cadera: [122, 114], tronco: -5, pieN: [104, 186], pieF: [108, 186], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, BARRA_Y], manoF: [121, BARRA_Y], codo: [0.3, 1], esc: { brazo: 0.95 }, ...extra });
const arriba = (extra = {}) => ({ cadera: [123, 79], tronco: -16, cabeza: 10, pieN: [108, 152], pieF: [112, 152], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, BARRA_Y], manoF: [121, BARRA_Y], codo: [0.6, 1], esc: { brazo: 0.85 }, ...extra });

// Sentado en máquina de jalón (mirando a la derecha). Hombro ~ (91.5, 111.7).
const JALON = { cadera: [100, 160], tronco: -10, pieN: [146, T], pieF: [149, T], rodilla: [1, -0.3] };
const MAT_JALON = [{ t: 'caja', p: [74, 170], w: 50 }, { t: 'maquina', tubos: [[[200, -14], [200, 204]], [[120, -6], [200, -6]]] }, { t: 'pad', en: { de: 'rodillaN', d: [-6, -10] }, w: 20, h: 8 }];
// Remo sentado en polea baja.
const REMO_S = { cadera: [88, 172], pieN: [150, 186], pieF: [153, 186], rodilla: [0.3, -1], puntaPie: -70 };
const MAT_REMO_S = [{ t: 'caja', p: [40, 182], w: 90, h: 10 }, { t: 'polea', torre: [214, 120] }, { t: 'pad', en: [158, 188], w: 8, h: 26 }];

// Remo inclinado con barra (bisagra a ~68°).
const REMO_B = { cadera: [86, 128], tronco: 68, pieN: [108, T], pieF: [111, T] };
// Remo a una mano apoyado en el banco.
const REMO_M = { cadera: [92, 118], tronco: 84, pieN: [74, T], pieF: [58, 145], rodillaF: [0, 1], puntaPieF: 180, manoF: [146, 148], codoF: [0, 1] };
const MAT_REMO_M = { t: 'banco', p: [48, 152], w: 104 };
// Curl de pie: codo pegado al costado.
const CURL_ABAJO = { manoN: H(4, 55), manoF: H(6, 55), codo: [-1, 0.2] };
const CURL_ARRIBA = { manoN: H(15, 8), manoF: H(17, 8), codo: [-1, 0.2] };

export const TIRON = {
  'Dominadas': { musc: ['espalda', 'biceps'], mat: [{ t: 'barraFija', p: [120, BARRA_Y] }], k: [colgado(), arriba()] },
  'Dominadas supinas (chin-up)': { musc: ['espalda', 'biceps'], mat: [{ t: 'barraFija', p: [120, BARRA_Y] }], k: [colgado({ esc: { brazo: 1 } }), arriba({ codo: [1, 0.6], esc: { brazo: 1 } })] },
  'Dominada escapular': { musc: ['espalda'], mat: [{ t: 'barraFija', p: [120, BARRA_Y] }], tramo: 700, k: [colgado({ encoger: 6, cadera: [122, 117], pieN: [104, 189], pieF: [108, 189] }), colgado({ encoger: -3, cadera: [122, 108], pieN: [104, 180], pieF: [108, 180] })] },
  'Dominada asistida con goma': { musc: ['espalda', 'biceps'], mat: [{ t: 'barraFija', p: [120, BARRA_Y] }, { t: 'goma', desde: [120, BARRA_Y], en: 'rodillaN' }], k: [colgado(), arriba()] },
  'Muscle up': {
    musc: ['espalda', 'triceps', 'pecho'], mat: [{ t: 'barraFija', p: [120, 64] }], tramo: 700,
    k: [
      { cadera: [122, 166], tronco: -5, pieN: [100, 196], pieF: [104, 196], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, 64], manoF: [121, 64], codo: [0.3, 1], esc: { brazo: 0.95 } },
      { cadera: [124, 126], tronco: -14, cabeza: 10, pieN: [104, 196], pieF: [108, 196], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, 64], manoF: [121, 64], codo: [0.6, 1], esc: { brazo: 0.85 } },
      { cadera: [104, 100], tronco: 34, pieN: [92, 176], pieF: [96, 176], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, 64], manoF: [121, 64], codo: [-1, 0.3] },
      { cadera: [114, 80], tronco: 12, pieN: [102, 158], pieF: [106, 158], puntaPie: 60, rodilla: [1, 0.2], manoN: [119, 64], manoF: [121, 64], codo: [-1, 0] },
    ],
  },
  'Remo invertido': {
    musc: ['espalda', 'biceps'], mat: [{ t: 'barraFija', p: [148, 130], w: 30 }, { t: 'maquina', tubos: [[[176, 130], [176, 204]]] }],
    k: [
      { cadera: [99, 187], tronco: 84, supino: true, pieN: [16, 196], pieF: [18, 196], puntaPie: -62, manoN: [148, 130], manoF: [150, 130], codo: [-0.3, 1] },
      { cadera: [93, 162], tronco: 66, supino: true, pieN: [16, 196], pieF: [18, 196], puntaPie: -62, manoN: [148, 130], manoF: [150, 130], codo: [-0.3, 1] },
    ],
  },
  'Remo en TRX': {
    musc: ['espalda', 'biceps'], mat: [{ t: 'trx', anclaje: [200, -10], en: 'manoN' }],
    k: [
      { cadera: [70, 127], tronco: -35, pieN: [118, 196], pieF: [121, 196], puntaPie: -50, manoN: [90, 63], manoF: [92, 63], codo: [-0.3, 1] },
      { cadera: [89, 117], tronco: -20, pieN: [118, 196], pieF: [121, 196], puntaPie: -50, manoN: H(14, -8), manoF: H(16, -8), codo: [-0.3, 1], esc: { brazo: 0.75 } },
    ],
  },
  'Remo con barra': { musc: ['espalda', 'biceps'], mat: [{ t: 'barra' }], k: [{ ...REMO_B, manoN: [133, 165], manoF: [135, 165], codo: [-1, -0.3] }, { ...REMO_B, manoN: [114, 133], manoF: [116, 133], codo: [-1, -0.3] }] },
  'Remo con mancuerna': { musc: ['espalda', 'biceps'], mat: [MAT_REMO_M, { t: 'mancuerna' }], k: [{ ...REMO_M, manoN: [141, 166], codo: [-1, -0.3] }, { ...REMO_M, manoN: [116, 128], codo: [-1, -0.3] }] },
  'Remo con kettlebell': { musc: ['espalda', 'biceps'], mat: [MAT_REMO_M, { t: 'kettlebell' }], k: [{ ...REMO_M, manoN: [141, 158], codo: [-1, -0.3] }, { ...REMO_M, manoN: [116, 124], codo: [-1, -0.3] }] },
  'Remo inclinado con mancuernas': {
    musc: ['espalda', 'biceps'], mat: [{ t: 'banco', p: [92, 164], w: 74, ang: 32 }, { t: 'banco', p: [64, 176], w: 40 }, { t: 'mancuerna', lado: 'ambos' }],
    k: [
      { cadera: [92, 150], tronco: 60, pieN: [62, T], pieF: [66, T], manoN: [136, 180], manoF: [138, 180], codo: [-1, -0.3] },
      { cadera: [92, 150], tronco: 60, pieN: [62, T], pieF: [66, T], manoN: [114, 140], manoF: [116, 140], codo: [-1, -0.3] },
    ],
  },
  'Remo renegado': {
    musc: ['espalda', 'abdomen'], mat: [{ t: 'mancuerna', lado: 'ambos' }],
    k: [
      { cadera: [103.6, 164.7], tronco: 71, pieN: [24, 191.5], pieF: [26, 191.5], puntaPie: 62, manoN: [150, 197], manoF: [152, 197], codo: [-1, -0.6] },
      { cadera: [103.6, 164.7], tronco: 71, pieN: [24, 191.5], pieF: [26, 191.5], puntaPie: 62, manoN: [126, 168], manoF: [152, 197], codo: [-1, -0.6] },
    ],
  },
  'Jalón al pecho': { musc: ['espalda', 'biceps'], mat: [...MAT_JALON, { t: 'cable', anclaje: [120, -6], en: 'manoN' }, { t: 'barraLarga' }], k: [{ ...JALON, manoN: H(4, -54), manoF: H(6, -54), codo: [0, 1] }, { ...JALON, manoN: H(12, 2), manoF: H(14, 2), codo: [-0.5, 1], esc: { brazo: 0.6 } }] },
  'Jalón con agarre estrecho': { musc: ['espalda', 'biceps'], mat: [...MAT_JALON, { t: 'cable', anclaje: [120, -6], en: 'manoN' }, { t: 'asa', w: 5 }], k: [{ ...JALON, manoN: H(6, -54), manoF: H(8, -54), codo: [0.3, 1] }, { ...JALON, manoN: H(14, 6), manoF: H(16, 6), codo: [-0.5, 1] }] },
  'Remo sentado en polea': {
    musc: ['espalda', 'biceps'], mat: [...MAT_REMO_S, { t: 'cable', anclaje: [208, 184], en: 'manoN' }, { t: 'asa', w: 5 }],
    k: [{ ...REMO_S, tronco: 14, manoN: H(54, 4), manoF: H(56, 4), codo: [-0.5, 1] }, { ...REMO_S, tronco: -4, manoN: CA(26, -20), manoF: CA(28, -20), codo: [-1, 0.2] }],
  },
  'Remo en máquina': {
    musc: ['espalda', 'biceps'], mat: [{ t: 'caja', p: [64, 170], w: 52 }, { t: 'pad', en: [120, 120], w: 9, h: 34 }, { t: 'asa', en: 'manoN', brazo: [180, 140] }],
    k: [{ cadera: [90, 160], tronco: 4, pieN: [134, T], pieF: [137, T], rodilla: [1, -0.3], manoN: H(54, 6), manoF: H(56, 6), codo: [-1, 0] }, { cadera: [90, 160], tronco: 4, pieN: [134, T], pieF: [137, T], rodilla: [1, -0.3], manoN: H(16, 10), manoF: H(18, 10), codo: [-1, 0] }],
  },
  'Remo alto en máquina': {
    musc: ['espalda', 'hombro'], mat: [{ t: 'caja', p: [64, 170], w: 52 }, { t: 'pad', en: [120, 120], w: 9, h: 34 }, { t: 'asa', en: 'manoN', brazo: [180, 100] }],
    k: [{ cadera: [90, 160], tronco: 4, pieN: [134, T], pieF: [137, T], rodilla: [1, -0.3], manoN: H(54, -2), manoF: H(56, -2), codo: [-1, -0.4] }, { cadera: [90, 160], tronco: 4, pieN: [134, T], pieF: [137, T], rodilla: [1, -0.3], manoN: H(14, -2), manoF: H(16, -2), codo: [-1, -0.4], esc: { brazo: 0.55 } }],
  },
  'Face pull': {
    musc: ['hombro', 'espalda'], mat: [{ t: 'polea', torre: [214, 40] }, { t: 'cable', anclaje: [206, 56], en: 'manoN' }],
    k: [{ ...PIE, tronco: -4, pieN: [104, T], pieF: [120, T], manoN: H(52, -4), manoF: H(54, -4), codo: [-0.5, 1] }, { ...PIE, tronco: -4, pieN: [104, T], pieF: [120, T], manoN: H(14, -14), manoF: H(16, -14), codo: [-0.6, -1], esc: { brazo: 0.5 } }],
  },
  'Pullover en polea': {
    musc: ['espalda'], mat: [{ t: 'polea', torre: [214, 10] }, { t: 'cable', anclaje: [206, 20], en: 'manoN' }],
    k: [{ ...PIE, tronco: 24, cadera: [100, 114], manoN: H(44, -34), manoF: H(46, -34), codo: [0, 1] }, { ...PIE, tronco: 24, cadera: [100, 114], manoN: H(10, 54), manoF: H(12, 54), codo: [0, 1] }],
  },
  'Curl de bíceps con barra': { musc: ['biceps'], mat: [{ t: 'barra', r: 19 }], k: [{ ...PIE, tronco: 0, ...CURL_ABAJO }, { ...PIE, tronco: 0, ...CURL_ARRIBA }] },
  'Curl de bíceps con mancuernas': { musc: ['biceps'], mat: [{ t: 'mancuerna', lado: 'ambos' }], k: [{ ...PIE, tronco: 0, ...CURL_ABAJO }, { ...PIE, tronco: 0, ...CURL_ARRIBA }] },
  'Curl martillo': { musc: ['biceps', 'antebrazo'], mat: [{ t: 'mancuerna', lado: 'ambos', larga: true, ang: 90 }], k: [{ ...PIE, tronco: 0, ...CURL_ABAJO }, { ...PIE, tronco: 0, ...CURL_ARRIBA }] },
  'Curl de bíceps en polea': { musc: ['biceps'], mat: [{ t: 'polea', torre: [214, 120] }, { t: 'cable', anclaje: [206, 196], en: 'manoN' }, { t: 'asa', w: 6 }], k: [{ ...PIE, tronco: 0, ...CURL_ABAJO }, { ...PIE, tronco: 0, ...CURL_ARRIBA }] },
  'Pájaros sentado': {
    musc: ['hombro', 'espalda'], mat: [{ t: 'caja', p: [62, 168], w: 50 }, { t: 'mancuerna', lado: 'ambos' }],
    k: [
      { cadera: [96, 160], tronco: 66, pieN: [140, T], pieF: [143, T], rodilla: [1, -0.4], manoN: H(2, 46), manoF: H(4, 46), codo: [-0.3, 1] },
      { cadera: [96, 160], tronco: 66, pieN: [140, T], pieF: [143, T], rodilla: [1, -0.4], manoN: H(-2, -4), manoF: H(0, -4), codo: [0, -1], esc: { brazo: 0.3, antebrazo: 0.35 } },
    ],
  },
  'Pájaros con goma': {
    musc: ['hombro', 'espalda'], mat: [{ t: 'goma', desde: 'pieN', en: 'manoN' }],
    k: [
      { cadera: [92, 122], tronco: 62, pieN: [110, T], pieF: [113, T], manoN: H(2, 50), manoF: H(4, 50), codo: [-0.3, 1] },
      { cadera: [92, 122], tronco: 62, pieN: [110, T], pieF: [113, T], manoN: H(-2, -4), manoF: H(0, -4), codo: [0, -1], esc: { brazo: 0.3, antebrazo: 0.35 } },
    ],
  },
  'Pájaros en máquina': {
    vista: 'frente', musc: ['hombro', 'espalda'], mat: [{ t: 'caja', p: [92, 152], w: 56, h: 12 }, { t: 'asa', en: 'manoN', w: 4 }, { t: 'asa', en: 'manoF', w: 4 }],
    k: [
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28, brazo: 0.3, antebrazo: 0.4 }, pieN: [106, 198], pieF: [134, 198], manoN: H(-12, 0), manoF: H(12, 0), codo: [1, 0] },
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28 }, pieN: [106, 198], pieF: [134, 198], manoN: H(-70, 0), manoF: H(70, 0), codo: [0, 1] },
    ],
  },
  'Aperturas con goma (pull apart)': {
    vista: 'frente', musc: ['hombro', 'espalda'], mat: [{ t: 'goma', desde: 'manoN', en: 'manoF' }],
    k: [
      { ...PIE_FRENTE, esc: { brazo: 0.3, antebrazo: 0.35 }, manoN: H(-12, 0), manoF: H(12, 0), codo: [1, 0] },
      { ...PIE_FRENTE, manoN: H(-70, 0), manoF: H(70, 0), codo: [0, 1] },
    ],
  },
  'Rotación externa de hombro con goma': {
    vista: 'frente', musc: ['hombro'], mat: [{ t: 'goma', desde: [226, 152], en: 'manoN' }],
    k: [
      { ...PIE_FRENTE, escN: { antebrazo: 0.25 }, manoN: H(-14, 36), codoN: [-0.2, 1] },
      { ...PIE_FRENTE, escN: { antebrazo: 0.9 }, manoN: H(-44, 32), codoN: [-0.2, 1] },
    ],
  },
  'Rotación interna de hombro con goma': {
    vista: 'frente', musc: ['hombro'], mat: [{ t: 'goma', desde: [12, 152], en: 'manoN' }],
    k: [
      { ...PIE_FRENTE, escN: { antebrazo: 0.9 }, manoN: H(-44, 32), codoN: [-0.2, 1] },
      { ...PIE_FRENTE, escN: { antebrazo: 0.8 }, manoN: H(4, 34), codoN: [-0.2, 1] },
    ],
  },
};
