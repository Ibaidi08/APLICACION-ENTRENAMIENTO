// Empuje: press de pecho y hombro, flexiones, fondos y tríceps.
import { T, H, CA, sentadilla, tablon, PIE, PIE_FRENTE, COLG, con } from './base.js';

// Tumbado en banco plano (boca arriba, cabeza a la derecha). Hombro en (129, 151).
const BANCO = { cadera: [80, 151], tronco: 90, supino: true, pieN: [44, T], pieF: [48, T], rodilla: [0.2, -1], codo: [-0.1, 1] };
const MAT_BANCO = { t: 'banco', p: [58, 162], w: 104 };
// Banco inclinado 30°. Hombro en (134.4, 135.5).
const INCL = { cadera: [92, 160], tronco: 60, supino: true, pieN: [56, T], pieF: [60, T], rodilla: [0.2, -1], codo: [-0.1, 1] };
const MAT_INCL = [{ t: 'banco', p: [60, 171], w: 44 }, { t: 'banco', p: [96, 168], w: 78, ang: 30, patas: false }, { t: 'maquina', tubos: [[[150, 132], [150, 204]]] }];
// Sentado en banco con respaldo.
const SENTADO = { cadera: [100, 156], tronco: -3, pieN: [140, T], pieF: [143, T], rodilla: [1, -0.2] };
const MAT_SENTADO = [{ t: 'caja', p: [70, 166], w: 50 }, { t: 'maquina', colchones: [[[86, 160], [82, 92], 6]] }];
// De pie con la barra en los hombros (press militar).
const MIL = { cadera: [110, 114], tronco: 0, pieN: [110, T], pieF: [113, T] };
const RACK = { manoN: H(8, -2), manoF: H(10, -2), codo: [1, 0.3], esc: { brazo: 0.55 } };
const ARRIBA = { manoN: H(1, -54), manoF: H(3, -54), codo: [-0.3, 0], esc: { brazo: 1 } };

const flexion = (bajo, op = {}, extra = {}) => ({ ...tablon(bajo ? (op.bajoY ?? 183) : (op.altoY ?? 145), op), codo: [-1, -0.6], ...(bajo ? { esc: { brazo: op.escBajo ?? 0.8 } } : {}), ...extra });

export const EMPUJE = {
  'Press banca': { musc: ['pecho', 'triceps', 'hombro'], mat: [MAT_BANCO, { t: 'barra' }], k: [{ ...BANCO, manoN: [129, 99], manoF: [131, 99], esc: { brazo: 0.93 } }, { ...BANCO, manoN: [118, 134], manoF: [120, 134], esc: { brazo: 0.55 } }] },
  'Press banca con mancuernas': { musc: ['pecho', 'triceps', 'hombro'], mat: [MAT_BANCO, { t: 'mancuerna', lado: 'ambos' }], k: [{ ...BANCO, manoN: [129, 99], manoF: [131, 99], esc: { brazo: 0.93 } }, { ...BANCO, manoN: [120, 136], manoF: [122, 136], esc: { brazo: 0.5 } }] },
  'Press banca inclinado': { musc: ['pecho', 'hombro', 'triceps'], mat: [...MAT_INCL, { t: 'barra' }], k: [{ ...INCL, manoN: [134, 84], manoF: [136, 84], esc: { brazo: 0.93 } }, { ...INCL, manoN: [123, 122], manoF: [125, 122], esc: { brazo: 0.55 } }] },
  'Press inclinado con mancuernas': { musc: ['pecho', 'hombro', 'triceps'], mat: [...MAT_INCL, { t: 'mancuerna', lado: 'ambos' }], k: [{ ...INCL, manoN: [134, 84], manoF: [136, 84], esc: { brazo: 0.93 } }, { ...INCL, manoN: [124, 124], manoF: [126, 124], esc: { brazo: 0.5 } }] },
  'Aperturas con mancuernas': { musc: ['pecho'], mat: [MAT_BANCO, { t: 'mancuerna', lado: 'ambos' }], k: [{ ...BANCO, manoN: [129, 101], manoF: [131, 101], esc: { brazo: 0.95 } }, { ...BANCO, manoN: [128, 142], manoF: [130, 142], esc: { brazo: 0.3, antebrazo: 0.45 } }] },
  'Pullover con mancuerna': { musc: ['pecho', 'espalda', 'triceps'], mat: [MAT_BANCO, { t: 'mancuerna' }], k: [{ ...BANCO, manoN: [131, 98], manoF: [133, 98], codo: [1, 0] }, { ...BANCO, manoN: [180, 148], manoF: [182, 148], codo: [0, -1] }] },
  'Press francés con barra Z': {
    musc: ['triceps'], mat: [MAT_BANCO, { t: 'barra', r: 13 }],
    k: [{ ...BANCO, manoN: [143, 97], manoF: [145, 97], codo: [0.3, -1] }, { ...BANCO, manoN: [158, 136], manoF: [160, 136], codo: [-0.3, -1] }],
  },
  'Press militar': { musc: ['hombro', 'triceps'], mat: [{ t: 'barra', r: 20 }], k: [{ ...MIL, cabeza: -6, ...RACK }, { ...MIL, ...ARRIBA }] },
  'Push press': {
    musc: ['hombro', 'triceps', 'cuadriceps'], mat: [{ t: 'barra', r: 20 }], tramo: 600,
    k: [{ ...MIL, cabeza: -6, ...RACK }, { ...sentadilla(14, 26, { dx: 8 }), cabeza: -6, ...RACK }, { ...MIL, pieN: [110, 194], pieF: [113, 194], puntaPie: 22, cadera: [110, 110], ...RACK }, { ...MIL, ...ARRIBA }],
  },
  'Press de hombro con mancuernas': { musc: ['hombro', 'triceps'], mat: [...MAT_SENTADO, { t: 'mancuerna', lado: 'ambos' }], k: [{ ...SENTADO, manoN: H(1, -4), manoF: H(3, -4), codo: [0, 1], esc: { brazo: 0.45 } }, { ...SENTADO, manoN: H(1, -54), manoF: H(3, -54), codo: [0, 1] }] },
  'Press Arnold': {
    musc: ['hombro', 'triceps'], mat: [...MAT_SENTADO, { t: 'mancuerna', lado: 'ambos' }],
    k: [{ ...SENTADO, manoN: H(10, -6), manoF: H(12, -6), codo: [1, 0.8], esc: { brazo: 0.5 } }, { ...SENTADO, manoN: H(3, -12), manoF: H(5, -12), codo: [0, 1], esc: { brazo: 0.45 } }, { ...SENTADO, manoN: H(1, -54), manoF: H(3, -54), codo: [0, 1] }],
  },
  'Press militar con kettlebells': { musc: ['hombro', 'triceps'], mat: [{ t: 'kettlebell', en: { de: 'manoN', d: [-4, -4] } }], k: [{ ...MIL, ...RACK, manoN: H(6, -3), manoF: H(8, -3) }, { ...MIL, ...ARRIBA }] },
  'Press de hombro con goma': { musc: ['hombro', 'triceps'], mat: [{ t: 'goma', desde: 'pieN', en: 'manoN' }], k: [{ ...MIL, ...RACK, manoN: H(5, -3), manoF: H(7, -3) }, { ...MIL, ...ARRIBA }] },
  'Press de hombro en máquina': { musc: ['hombro', 'triceps'], mat: [...MAT_SENTADO, { t: 'asa', en: 'manoN', brazo: [88, 40] }], k: [{ ...SENTADO, manoN: H(4, -4), manoF: H(6, -4), codo: [0.2, 1], esc: { brazo: 0.45 } }, { ...SENTADO, manoN: H(3, -52), manoF: H(5, -52), codo: [0, 1] }] },
  'Elevaciones laterales': {
    vista: 'frente', musc: ['hombro'], mat: [{ t: 'mancuerna', lado: 'ambos', redonda: true }],
    k: [{ ...PIE_FRENTE, manoN: H(-24, 53), manoF: H(24, 53), codo: [1, 0] }, { ...PIE_FRENTE, manoN: H(-70, 4), manoF: H(70, 4), codo: [0, 1] }],
  },
  'Elevaciones laterales con goma': {
    vista: 'frente', musc: ['hombro'], mat: [{ t: 'goma', desde: 'pieN', en: 'manoN', desde2: 'pieF', en2: 'manoF' }],
    k: [{ ...PIE_FRENTE, manoN: H(-24, 53), manoF: H(24, 53), codo: [1, 0] }, { ...PIE_FRENTE, manoN: H(-70, 4), manoF: H(70, 4), codo: [0, 1] }],
  },
  'Elevación lateral en polea': {
    vista: 'frente', musc: ['hombro'], mat: [{ t: 'polea', torre: [214, 40] }, { t: 'cable', anclaje: [208, 196], en: 'manoN' }],
    k: [{ ...PIE_FRENTE, manoN: H(10, 50), manoF: CA(14, -4), codo: [1, 0] }, { ...PIE_FRENTE, manoN: H(-70, 4), manoF: CA(14, -4), codo: [0, 1] }],
  },
  'Elevaciones frontales': { musc: ['hombro'], mat: [{ t: 'mancuerna', lado: 'ambos' }], k: [con(PIE, { tronco: 0 }), con(PIE, { tronco: 0, manoN: H(55, 0), manoF: H(55, 2), codo: [0, 1] })] },
  'Encogimientos con mancuernas': {
    vista: 'frente', musc: ['espalda'], mat: [{ t: 'mancuerna', lado: 'ambos', redonda: true }], tramo: 600,
    k: [{ ...PIE_FRENTE, manoN: H(-20, 54), manoF: H(20, 54), codo: [1, 0] }, { ...PIE_FRENTE, encoger: 7, manoN: H(-20, 47), manoF: H(20, 47), codo: [1, 0] }],
  },
  'Patada de tríceps': {
    musc: ['triceps'], mat: [{ t: 'banco', p: [130, 158], w: 70 }, { t: 'mancuerna' }],
    k: [
      { cadera: [100, 118], tronco: 72, pieN: [92, T], pieF: [118, T], rodillaF: [1, 0], manoN: [117, 139], manoF: [168, 156], codo: [0, -1], codoF: [0.3, 1] },
      { cadera: [100, 118], tronco: 72, pieN: [92, T], pieF: [118, T], rodillaF: [1, 0], manoN: [93, 122], manoF: [168, 156], codo: [0, -1], codoF: [0.3, 1] },
    ],
  },
  'Extensión de tríceps por encima de la cabeza': { musc: ['triceps'], mat: [{ t: 'mancuerna' }], k: [{ ...MIL, manoN: H(-1, -54), manoF: H(1, -54), codo: [0.2, -1] }, { ...MIL, manoN: H(-10, -10), manoF: H(-8, -10), codo: [0.2, -1] }] },
  'Extensión de tríceps con cuerda': {
    musc: ['triceps'], mat: [{ t: 'polea', torre: [212, 24] }, { t: 'cable', anclaje: [205, 34], en: 'manoN' }],
    k: [{ ...MIL, tronco: 6, manoN: H(20, 22), manoF: H(22, 22), codo: [-0.8, 1] }, { ...MIL, tronco: 6, manoN: H(6, 54), manoF: H(8, 54), codo: [-0.8, 1] }],
  },
  'Press de pecho en máquina': {
    musc: ['pecho', 'triceps'], mat: [{ t: 'caja', p: [70, 166], w: 50 }, { t: 'maquina', colchones: [[[84, 160], [80, 90], 6]] }, { t: 'asa', en: 'manoN', w: 4 }],
    k: [{ ...SENTADO, manoN: H(10, 4), manoF: H(12, 4), codo: [-1, 0.2], esc: { brazo: 0.5 } }, { ...SENTADO, manoN: H(54, 4), manoF: H(56, 4), codo: [-1, 0.2] }],
  },
  'Contractor de pecho (pec deck)': {
    vista: 'frente', musc: ['pecho'], mat: [{ t: 'caja', p: [92, 152], w: 56, h: 12 }, { t: 'pad', en: { de: 'manoN', d: [0, 12] }, w: 9, h: 26 }, { t: 'pad', en: { de: 'manoF', d: [0, 12] }, w: 9, h: 26 }],
    k: [
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28 }, pieN: [106, 198], pieF: [134, 198], manoN: H(-48, -24), manoF: H(48, -24), codo: [1, 0.6] },
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28, brazo: 0.55 }, pieN: [106, 198], pieF: [134, 198], manoN: H(-6, -20), manoF: H(6, -20), codo: [1, 0.6] },
    ],
  },
  'Cruce de poleas': {
    vista: 'frente', musc: ['pecho'], mat: [{ t: 'polea', torre: [12, 20] }, { t: 'polea', torre: [228, 20] }, { t: 'cable', anclaje: [20, 28], en: 'manoN' }, { t: 'cable', anclaje: [220, 28], en: 'manoF' }],
    k: [{ ...PIE_FRENTE, pieN: [104, T], pieF: [136, T], manoN: H(-62, -14), manoF: H(62, -14), codo: [1, 0.3] }, { ...PIE_FRENTE, pieN: [104, T], pieF: [136, T], manoN: H(-6, 42), manoF: H(6, 42), codo: [1, 0.3] }],
  },
  'Flexiones': { musc: ['pecho', 'triceps', 'hombro'], k: [flexion(false), flexion(true)] },
  'Flexiones abiertas': { musc: ['pecho', 'hombro'], k: [flexion(false), flexion(true, { escBajo: 0.55 })] },
  'Flexiones diamante (tríceps)': { musc: ['triceps', 'pecho'], k: [flexion(false, { manoX: 140 }, { codo: [-1, 0] }), flexion(true, { manoX: 140, escBajo: 1 }, { codo: [-1, 0] })] },
  'Flexiones inclinadas': { musc: ['pecho', 'triceps'], mat: [{ t: 'caja', p: [150, 162], w: 46 }], k: [flexion(false, { tob: [34, 191], manoX: 162, manoY: 158, altoY: 104 }), flexion(true, { tob: [34, 191], manoX: 162, manoY: 158, bajoY: 142 })] },
  'Flexiones declinadas': { musc: ['pecho', 'hombro', 'triceps'], mat: [{ t: 'caja', p: [16, 168], w: 40 }], k: [flexion(false, { tob: [40, 158], altoY: 145 }), flexion(true, { tob: [40, 158], bajoY: 182 })] },
  'Flexiones en TRX': { musc: ['pecho', 'triceps', 'abdomen'], mat: [{ t: 'trx', anclaje: [196, 8], en: 'manoN' }], k: [flexion(false, { tob: [34, 192], manoX: 164, manoY: 150, altoY: 96 }), flexion(true, { tob: [34, 192], manoX: 164, manoY: 150, bajoY: 132, escBajo: 0.6 })] },
  'Flexión pliométrica': { musc: ['pecho', 'triceps'], tramo: 450, pausa: 150, k: [flexion(false), flexion(true), flexion(false, { altoY: 128, manoY: 186 })] },
  'Flexiones en pino': {
    musc: ['hombro', 'triceps'], mat: [{ t: 'pared', x: 162 }],
    k: [
      { cadera: [150, 96], tronco: 180, pieN: [156, 18], pieF: [158, 18], puntaPie: -90, manoN: [146, 200], manoF: [148, 200], codo: [-1, 0] },
      { cadera: [152, 124], tronco: 180, pieN: [158, 44], pieF: [160, 44], puntaPie: -90, manoN: [146, 200], manoF: [148, 200], codo: [-1, 0], esc: { brazo: 0.6 } },
    ],
  },
  'Fondos en paralelas': {
    musc: ['triceps', 'pecho'], mat: [{ t: 'paralelas', p: [120, 122] }],
    k: [
      { cadera: [111, 114], tronco: 8, pieN: [88, 180], pieF: [90, 180], rodilla: [0.3, 1], puntaPie: 60, manoN: [120, 122], manoF: [122, 122], codo: [-1, 0] },
      { cadera: [106, 140], tronco: 20, pieN: [84, 198], pieF: [86, 198], rodilla: [0.3, 1], puntaPie: 60, manoN: [120, 122], manoF: [122, 122], codo: [-1, 0] },
    ],
  },
  'Fondos en banco': {
    musc: ['triceps'], mat: [{ t: 'banco', p: [56, 164], w: 54 }],
    k: [
      { cadera: [104, 152], tronco: 0, pieN: [176, T], pieF: [179, T], rodilla: [1, -0.4], manoN: [97, 162], manoF: [99, 162], codo: [-1, -0.3] },
      { cadera: [106, 178], tronco: 6, pieN: [176, T], pieF: [179, T], rodilla: [1, -0.4], manoN: [97, 162], manoF: [99, 162], codo: [-1, -0.3] },
    ],
  },
  'Pase de pecho con balón medicinal': {
    musc: ['pecho', 'triceps'], mat: [{ t: 'balon', r: 12 }], tramo: 500,
    k: [{ ...PIE, pieN: [130, T], pieF: [92, T], puntaPieF: 0, tronco: 4, manoN: H(16, 12), manoF: H(18, 12), codo: [-1, 0.3], esc: { brazo: 0.55 } }, { ...PIE, cadera: [116, 115], pieN: [130, T], pieF: [92, T], tronco: 10, manoN: H(56, 6), manoF: H(58, 6), codo: [-1, 0.3] }],
  },
};
