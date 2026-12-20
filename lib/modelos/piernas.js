// Piernas y cadera: sentadillas, zancadas, bisagras, puentes, gemelos y máquinas.
import { L } from '../modelo.js';
import { T, H, CA, rad, rodillaDe, caderaDe, sentadilla, bisagra, COLG, PIE, PIE_FRENTE, con, mover, hombro } from './base.js';

// Manos cruzadas sobre el pecho, sea cual sea la inclinación del tronco.
const pecho = (tronco, d = 11, b = 10, supino = false) => {
  const s = supino ? -1 : 1;
  const u = [Math.sin(rad(tronco)), -Math.cos(rad(tronco))];
  const fr = [-u[1] * s, u[0] * s];
  return { manoN: H(fr[0] * d - u[0] * b, fr[1] * d - u[1] * b), manoF: H(fr[0] * d - u[0] * (b - 3), fr[1] * d - u[1] * (b - 3)), codo: [-u[0] * 0.5 + fr[0], -u[1] * 0.5 + fr[1] + 0.3] };
};
const ARRIBA_PIE = { cadera: [107, 114.5], tronco: -2, pieN: [108, T], pieF: [111, T], manoN: [111, 121], manoF: [113, 121], codo: [-0.3, 1] };

// Sentadilla con barra a la espalda, delante, mancuernas…
const sent = (tibia, muslo, op, manos) => ({ ...sentadilla(tibia, muslo, op), ...manos });
const BARRA_ESP = { manoN: H(-3, -2), manoF: H(0, -2), codo: [-1, 0.7], esc: { brazo: 0.8 } };
const BARRA_DEL = { manoN: H(8, -3), manoF: H(10, -3), codo: [1, -0.5], esc: { brazo: 0.6 } };
const GOBLET = { manoN: H(13, 14), manoF: H(15, 14), codo: [0.3, 1], esc: { brazo: 0.75 } };
const BRAZOS_DEL = { manoN: H(52, 3), manoF: H(54, 3), codo: [0, 1] };

// Zancada estática: pie delantero en x=150, trasero de puntillas.
const zanc = (bajo, extra = {}) => ({ cadera: bajo ? [111, 156] : [107, 127], tronco: 2, pieN: [150, T], pieF: [71, 188], puntaPieF: 55, rodillaF: [0.3, 1], ...extra });

// Buenos días: tronco inclinado, rodillas algo flexionadas, cadera atrás.
const buenosDias = (tr) => {
  const rod = rodillaDe([110, T], 5);
  const objetivoX = 122 - L.tronco * Math.sin(rad(tr));
  const m = Math.asin(Math.max(-1, Math.min(1, (rod[0] - objetivoX) / L.muslo))) * 180 / Math.PI;
  const cad = caderaDe(rod, m);
  return { cadera: cad, tronco: tr, pieN: [110, T], pieF: [113, T], ...BARRA_ESP };
};

// Puentes de glúteo y hip thrust (boca arriba, cabeza a la izquierda).
const HT_HOMBRO = [70, 158];
const puente = (cad, hom, extra = {}) => ({ cadera: cad, tronco: Math.atan2(hom[0] - cad[0], cad[1] - hom[1]) * 180 / Math.PI, pieN: [150, T], pieF: [153, T], rodilla: [0, -1], ...extra });

// Elevación de talones: el cuerpo sube y el pie se inclina sobre las puntas.
const talones = (p, alto) => mover(con(p, { puntaPie: alto ? 32 : 0 }), 0, alto ? -10 : 0);

export const PIERNAS = {
  'Sentadilla trasera': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'barra', en: H(-6, -2) }], tramo: 900, k: [sent(3, 2, { dx: -6 }, BARRA_ESP), sent(22, 52, { dx: -6 }, BARRA_ESP), sent(36, 98, { dx: -6 }, BARRA_ESP)] },
  'Sentadilla frontal': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'barra', en: H(9, -3) }], tramo: 900, k: [sent(3, 2, { dx: 9 }, BARRA_DEL), sent(26, 55, { dx: 9 }, BARRA_DEL), sent(40, 104, { dx: 9 }, BARRA_DEL)] },
  'Sentadilla con mancuernas': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'mancuerna', lado: 'ambos' }], tramo: 900, k: [sent(3, 2, { dx: 2 }, COLG), sent(22, 52, { dx: 2 }, COLG), sent(34, 96, { dx: 2 }, COLG)] },
  'Sentadilla sin peso': { musc: ['cuadriceps', 'gluteo'], tramo: 900, k: [sent(3, 2, { dx: 6 }, COLG), sent(22, 52, { dx: 8 }, BRAZOS_DEL), sent(36, 100, { dx: 10 }, BRAZOS_DEL)] },
  'Sentadilla goblet': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'kettlebell', ambas: true }], tramo: 900, k: [sent(3, 2, { dx: 13 }, GOBLET), sent(25, 55, { dx: 13 }, GOBLET), sent(40, 104, { dx: 13 }, GOBLET)] },
  'Sentadilla con goma': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'goma', desde: 'pieN', en: 'manoN' }], tramo: 900, k: [sent(3, 2, { dx: 4 }, { manoN: H(5, -2), manoF: H(7, -2), codo: [0.4, 1], esc: { brazo: 0.6 } }), sent(34, 96, { dx: 4 }, { manoN: H(5, -2), manoF: H(7, -2), codo: [0.4, 1], esc: { brazo: 0.6 } })] },
  'Sentadilla en multipower': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'carril', x: 104 }, { t: 'barra', en: H(-6, -2) }], tramo: 900, k: [sent(-2, 6, { x: 120, cargaX: 110, dx: -6 }, BARRA_ESP), sent(30, 100, { x: 120, cargaX: 110, dx: -6 }, BARRA_ESP)] },
  'Sentadilla hack': {
    musc: ['cuadriceps', 'gluteo'],
    mat: [{ t: 'maquina', tubos: [[[78, 204], [126, 92]]], colchones: [[[96, 168], [132, 88], 6]] }, { t: 'pad', en: H(-1, -9), w: 22, h: 8, ang: -25 }, { t: 'caja', p: [120, 196], w: 40, h: 9 }],
    k: [
      { cadera: [133, 112], tronco: -24, pieN: [132, 190], pieF: [135, 190], manoN: H(7, -6), manoF: H(9, -6), codo: [0.8, 1], esc: { brazo: 0.6 } },
      { cadera: [108, 158], tronco: -24, pieN: [132, 190], pieF: [135, 190], manoN: H(7, -6), manoF: H(9, -6), codo: [0.8, 1], esc: { brazo: 0.6 } },
    ],
  },
  'Prensa de piernas': {
    musc: ['cuadriceps', 'gluteo'],
    mat: [{ t: 'maquina', colchones: [[[60, 176], [110, 176], 6], [[52, 172], [96, 140], 6]], tubos: [[[85, 182], [85, 204]], [[150, 120], [205, 190]]] }, { t: 'pad', en: { de: 'tobilloN', d: [6, 4] }, w: 46, h: 7, ang: -50 }],
    k: [
      { cadera: [96, 166], tronco: -56, cabeza: 10, pieN: [155, 116], pieF: [158, 118], puntaPie: -45, rodilla: [-0.2, -1], manoN: [112, 174], manoF: [114, 174], codo: [0, 1] },
      { cadera: [96, 166], tronco: -56, cabeza: 10, pieN: [128, 132], pieF: [131, 134], puntaPie: -45, rodilla: [-0.2, -1], manoN: [112, 174], manoF: [114, 174], codo: [0, 1] },
    ],
  },
  'Extensión de cuádriceps': {
    musc: ['cuadriceps'],
    mat: [{ t: 'maquina', colchones: [[[72, 170], [140, 170], 6], [[70, 168], [64, 104], 6]], tubos: [[[100, 176], [100, 204]]] }, { t: 'rodilloMaq', en: { de: 'tobilloN', d: [5, 2] }, brazo: [142, 166] }],
    k: [
      { cadera: [92, 158], tronco: -6, pieN: [142, 200], pieF: [145, 200], rodilla: [0.2, -1], puntaPie: 70, manoN: [100, 172], manoF: [102, 172], codo: [-0.6, 1] },
      { cadera: [92, 158], tronco: -6, pieN: [182, 152], pieF: [185, 152], rodilla: [0.2, -1], puntaPie: -60, manoN: [100, 172], manoF: [102, 172], codo: [-0.6, 1] },
    ],
  },
  'Curl femoral tumbado': {
    musc: ['isquios'],
    mat: [{ t: 'banco', p: [46, 162], w: 150 }, { t: 'rodilloMaq', en: { de: 'tobilloN', d: [-4, -5] }, brazo: [50, 160] }],
    k: [
      { cadera: [96, 150], tronco: 90, cabeza: -8, pieN: [14, 152], pieF: [16, 152], rodilla: [0, 1], puntaPie: 180, manoN: [176, 168], manoF: [178, 168], codo: [0, 1] },
      { cadera: [96, 150], tronco: 90, cabeza: -8, pieN: [76, 112], pieF: [78, 112], rodilla: [0, 1], puntaPie: 230, manoN: [176, 168], manoF: [178, 168], codo: [0, 1] },
    ],
  },
  'Curl femoral sentado': {
    musc: ['isquios'],
    mat: [{ t: 'maquina', colchones: [[[72, 170], [140, 170], 6], [[70, 168], [60, 104], 6]], tubos: [[[100, 176], [100, 204]]] }, { t: 'rodilloMaq', en: { de: 'tobilloN', d: [-3, 6] }, brazo: [142, 166] }],
    k: [
      { cadera: [92, 158], tronco: -8, pieN: [182, 152], pieF: [185, 152], rodilla: [0.2, -1], puntaPie: -60, manoN: [100, 172], manoF: [102, 172], codo: [-0.6, 1] },
      { cadera: [92, 158], tronco: -8, pieN: [130, 198], pieF: [133, 198], rodilla: [0.2, -1], puntaPie: 70, manoN: [100, 172], manoF: [102, 172], codo: [-0.6, 1] },
    ],
  },
  'Curl femoral sentado con goma': {
    musc: ['isquios'],
    mat: [{ t: 'caja', p: [60, 162], w: 60 }, { t: 'goma', desde: [225, 160], en: 'tobilloN' }],
    k: [
      { cadera: [92, 150], tronco: -2, pieN: [176, 156], pieF: [179, 156], rodilla: [0.2, -1], puntaPie: -60, manoN: [100, 164], manoF: [102, 164], codo: [-0.6, 1] },
      { cadera: [92, 150], tronco: -2, pieN: [124, 196], pieF: [127, 196], rodilla: [0.2, -1], puntaPie: 70, manoN: [100, 164], manoF: [102, 164], codo: [-0.6, 1] },
    ],
  },
  'Elevación de gemelo con mancuernas': { musc: ['gemelo'], mat: [{ t: 'mancuerna', lado: 'ambos' }], tramo: 700, k: [con(PIE, { puntaPie: 0 }), talones(PIE, true)] },
  'Elevación de gemelo de pie en máquina': {
    musc: ['gemelo'],
    mat: [{ t: 'pad', en: H(-2, -8), w: 26, h: 8 }, { t: 'maquina', tubos: [[[96, 30], [96, 204]]] }, { t: 'caja', p: [112, 195], w: 34, h: 10 }],
    tramo: 700,
    k: [mover(con(PIE, { manoN: H(2, -6), manoF: H(4, -6), codo: [0.5, 1], esc: { brazo: 0.6 } }), 0, -8), mover(con(PIE, { puntaPie: 32, manoN: H(2, -6), manoF: H(4, -6), codo: [0.5, 1], esc: { brazo: 0.6 } }), 0, -18)],
  },
  'Elevación de gemelo sentado': {
    musc: ['gemelo'],
    mat: [{ t: 'caja', p: [60, 160], w: 52 }, { t: 'pad', en: { de: 'rodillaN', d: [-4, -9] }, w: 26, h: 8 }, { t: 'caja', p: [126, 193], w: 30, h: 12 }],
    tramo: 700,
    k: [
      { cadera: [92, 148], tronco: 4, pieN: [134, 186], pieF: [137, 186], rodilla: [1, -0.3], puntaPie: 0, manoN: [122, 140], manoF: [124, 140], codo: [-0.3, 1] },
      { cadera: [92, 146], tronco: 4, pieN: [134, 176], pieF: [137, 176], rodilla: [1, -0.3], puntaPie: 32, manoN: [122, 140], manoF: [124, 140], codo: [-0.3, 1] },
    ],
  },
  'Abductores en máquina': {
    vista: 'frente', musc: ['abductores', 'gluteo'],
    mat: [{ t: 'caja', p: [88, 152], w: 64, h: 12 }, { t: 'pad', en: { de: 'rodillaN', d: [-9, 2] }, w: 22, h: 7, ang: 90 }, { t: 'pad', en: { de: 'rodillaF', d: [9, 2] }, w: 22, h: 7, ang: 90 }],
    k: [
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28 }, pieN: [113, 198], pieF: [127, 198], rodilla: [0.3, 0], manoN: [96, 154], manoF: [144, 154], codo: [1, 0] },
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28 }, pieN: [92, 198], pieF: [148, 198], rodilla: [0.3, 0], manoN: [96, 154], manoF: [144, 154], codo: [1, 0] },
    ],
  },
  'Aductores en máquina': {
    vista: 'frente', musc: ['aductores'],
    mat: [{ t: 'caja', p: [88, 152], w: 64, h: 12 }, { t: 'pad', en: { de: 'rodillaN', d: [7, 2] }, w: 22, h: 7, ang: 90 }, { t: 'pad', en: { de: 'rodillaF', d: [-7, 2] }, w: 22, h: 7, ang: 90 }],
    k: [
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28 }, pieN: [92, 198], pieF: [148, 198], rodilla: [0.3, 0], manoN: [96, 154], manoF: [144, 154], codo: [1, 0] },
      { cadera: [120, 142], tronco: 0, esc: { muslo: 0.28 }, pieN: [114, 198], pieF: [126, 198], rodilla: [0.3, 0], manoN: [96, 154], manoF: [144, 154], codo: [1, 0] },
    ],
  },
  'Zancadas caminando': {
    musc: ['cuadriceps', 'gluteo'],
    k: [mover(con(PIE, { manoN: CA(9, -7), manoF: CA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } }), -20, 0), mover(zanc(true, { manoN: CA(9, -7), manoF: CA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } }), 20, 0)],
  },
  'Zancadas con mancuernas': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'mancuerna', lado: 'ambos' }], k: [zanc(false, COLG), zanc(true, COLG)] },
  'Zancada con barra': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'barra', en: H(-6, -2) }], k: [zanc(false, BARRA_ESP), zanc(true, BARRA_ESP)] },
  'Zancada búlgara': {
    musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'banco', p: [22, 165], w: 52 }, { t: 'mancuerna', lado: 'ambos' }],
    k: [
      { cadera: [102, 120], tronco: 8, pieN: [130, T], pieF: [62, 158], puntaPieF: 175, rodillaF: [0.3, 1], ...COLG },
      { cadera: [100, 152], tronco: 12, pieN: [130, T], pieF: [62, 158], puntaPieF: 175, rodillaF: [0.3, 1], ...COLG },
    ],
  },
  'Sentadilla búlgara en TRX': {
    musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'trx', anclaje: [40, 14], en: 'tobilloF' }],
    k: [
      { cadera: [102, 120], tronco: 6, pieN: [130, T], pieF: [58, 164], puntaPieF: 175, rodillaF: [0.3, 1], manoN: CA(9, -7), manoF: CA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } },
      { cadera: [100, 152], tronco: 10, pieN: [130, T], pieF: [60, 172], puntaPieF: 175, rodillaF: [0.3, 1], manoN: H(44, 8), manoF: H(46, 8), codo: [0, 1] },
    ],
  },
  'Subida al cajón con mancuernas': {
    musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'caja', p: [126, 175], w: 52 }, { t: 'mancuerna', lado: 'ambos' }],
    k: [
      { cadera: [112, 128], tronco: 12, pieN: [140, 168], pieF: [100, T], ...COLG },
      { cadera: [134, 96], tronco: 6, pieN: [140, 168], pieF: [118, 171], puntaPieF: 30, ...COLG },
      { cadera: [139, 84], tronco: 2, pieN: [140, 168], pieF: [137, 168], ...COLG },
    ],
  },
  'Subida al cajón con elevación de rodilla': {
    musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'caja', p: [126, 175], w: 52 }],
    k: [
      { cadera: [112, 128], tronco: 12, pieN: [140, 168], pieF: [100, T], manoN: H(30, 30), manoF: H(-20, 45), codo: [0.2, 1] },
      { cadera: [134, 96], tronco: 6, pieN: [140, 168], pieF: [120, 168], puntaPieF: 30, manoN: H(10, 50), manoF: H(-6, 50), codo: [-0.2, 1] },
      { cadera: [139, 84], tronco: 0, pieN: [140, 168], pieF: [166, 128], rodillaF: [1, -0.4], puntaPieF: 30, manoN: H(-22, 42), manoF: H(32, 22), codo: [0, 1] },
    ],
  },
  'Peso muerto': { musc: ['gluteo', 'isquios', 'lumbar'], mat: [{ t: 'barra' }], tramo: 900, k: [bisagra(9, 183, { delante: 4 }), bisagra(1, 152, { delante: 2 }), ARRIBA_PIE] },
  'Peso muerto rumano': { musc: ['isquios', 'gluteo'], mat: [{ t: 'barra' }], k: [ARRIBA_PIE, bisagra(6, 165, { delante: 6 })] },
  'Peso muerto rumano con mancuernas': { musc: ['isquios', 'gluteo'], mat: [{ t: 'mancuerna', lado: 'ambos' }], k: [ARRIBA_PIE, bisagra(6, 165, { delante: 6 })] },
  'Peso muerto sumo': { musc: ['gluteo', 'aductores', 'cuadriceps'], mat: [{ t: 'barra' }], k: [bisagra(2, 183, { delante: 6 }), ARRIBA_PIE] },
  'Peso muerto con barra hexagonal': { musc: ['cuadriceps', 'gluteo'], mat: [{ t: 'barra', r: 21 }], k: [bisagra(14, 182, { cargaX: 110, delante: 3 }), con(ARRIBA_PIE, { manoN: [109, 121], manoF: [111, 121] })] },
  'Buenos días con barra': { musc: ['isquios', 'gluteo', 'lumbar'], mat: [{ t: 'barra', en: H(-6, -2) }], k: [buenosDias(2), buenosDias(72)] },
  'Buenos días con goma': { musc: ['isquios', 'gluteo', 'lumbar'], mat: [{ t: 'goma', desde: 'pieN', en: H(-4, -2) }], k: [buenosDias(2), buenosDias(72)] },
  'Pull through en polea': {
    musc: ['gluteo', 'isquios'], mat: [{ t: 'polea', torre: [14, 150] }, { t: 'cable', anclaje: [20, 194], en: 'medio' }],
    k: [
      con(bisagra(8, 176, { cargaX: 100, delante: -8 }), { codo: [0.3, 1] }),
      { cadera: [108, 114], tronco: 0, pieN: [108, T], pieF: [111, T], manoN: CA(8, 6), manoF: CA(10, 6), codo: [-0.3, 1] },
    ],
  },
  'Extensiones lumbares (banco romano)': {
    musc: ['lumbar', 'gluteo', 'isquios'], mat: [{ t: 'maquina', colchones: [[[106, 152], [132, 126], 7], [[58, 194], [70, 194], 6]], tubos: [[[64, 200], [120, 150]], [[90, 175], [90, 204]]] }],
    k: [
      { cadera: [126, 128], tronco: 45, pieN: [66, 188], pieF: [68, 188], puntaPie: -45, rodilla: [0.5, -1], ...pecho(45) },
      { cadera: [126, 128], tronco: 128, curva: 5, pieN: [66, 188], pieF: [68, 188], puntaPie: -45, rodilla: [0.5, -1], ...pecho(128) },
    ],
  },
  'Hiperextensión inversa': {
    musc: ['gluteo', 'isquios', 'lumbar'], mat: [{ t: 'banco', p: [116, 140], w: 96 }],
    k: [
      { cadera: [122, 128], tronco: 90, cabeza: -10, pieN: [104, 202], pieF: [106, 202], rodilla: [1, 0], puntaPie: 90, manoN: [200, 150], manoF: [202, 150], codo: [0, 1] },
      { cadera: [122, 128], tronco: 90, cabeza: -10, pieN: [40, 116], pieF: [42, 116], rodilla: [0, 1], puntaPie: 200, manoN: [200, 150], manoF: [202, 150], codo: [0, 1] },
    ],
  },
  'Glute ham raise': {
    musc: ['isquios', 'gluteo'], mat: [{ t: 'maquina', colchones: [[[100, 160], [124, 160], 7]], tubos: [[[110, 166], [110, 204]], [[68, 136], [68, 204]]] }, { t: 'pad', en: [70, 132], w: 12, h: 12 }],
    k: [
      { cadera: [154, 148], tronco: 90, cabeza: -10, pieN: [74, 140], pieF: [76, 140], puntaPie: 200, rodilla: [0, 1], ...pecho(90) },
      { cadera: [114, 108], tronco: 0, pieN: [74, 140], pieF: [76, 140], puntaPie: 200, rodilla: [0.3, 1], ...pecho(0) },
    ],
  },
  'Curl femoral nórdico': {
    musc: ['isquios'], mat: [{ t: 'esterilla', x: 50, w: 130 }, { t: 'pad', en: [70, 192], w: 12, h: 10 }],
    k: [
      { cadera: [110, 158], tronco: 0, pieN: [72, 196], pieF: [74, 196], puntaPie: 175, rodilla: [0.3, 1], ...pecho(0) },
      { cadera: [147, 186], tronco: 72, cabeza: -10, pieN: [72, 196], pieF: [74, 196], puntaPie: 175, rodilla: [0.3, 1], manoN: H(26, 30), manoF: H(28, 30), codo: [-0.4, 1] },
    ],
  },
  'Hip thrust': {
    musc: ['gluteo', 'isquios'], mat: [{ t: 'banco', p: [20, 165], w: 52 }, { t: 'barra', en: CA(0, -15) }],
    k: [
      puente([110, 186], HT_HOMBRO, { cabeza: 20, manoN: CA(2, -14), manoF: CA(4, -14), codo: [0.3, -1] }),
      puente([119, 158], HT_HOMBRO, { cabeza: 25, manoN: CA(2, -14), manoF: CA(4, -14), codo: [0.3, -1] }),
    ],
  },
  'Puente de glúteo con barra': {
    musc: ['gluteo', 'isquios'], mat: [{ t: 'barra', en: CA(0, -14), r: 20 }],
    k: [
      puente([118, 191], [70, 193], { cabeza: 0, manoN: CA(2, -12), manoF: CA(4, -12), codo: [0.3, -1] }),
      puente([114, 171], [70, 193], { cabeza: 24, manoN: CA(2, -13), manoF: CA(4, -13), codo: [0.3, -1] }),
    ],
  },
  'Puente de glúteo con goma': {
    musc: ['gluteo', 'abductores'], mat: [{ t: 'gomaRodillas' }],
    k: [
      puente([118, 191], [70, 193], { cabeza: 0, manoN: [96, 202], manoF: [98, 202], codo: [0, -1] }),
      puente([114, 171], [70, 193], { cabeza: 24, manoN: [96, 202], manoF: [98, 202], codo: [0, -1] }),
    ],
  },
  'Puente de glúteo a una pierna': {
    musc: ['gluteo', 'isquios'],
    k: [
      puente([118, 191], [70, 193], { cabeza: 0, pieN: [196, 152], rodillaN: [0, -1], puntaPieN: -60, manoN: [96, 202], manoF: [98, 202], codo: [0, -1] }),
      puente([114, 171], [70, 193], { cabeza: 24, pieN: [194, 134], rodillaN: [0, -1], puntaPieN: -60, manoN: [96, 202], manoF: [98, 202], codo: [0, -1] }),
    ],
  },
  'Patada de glúteo en polea': {
    musc: ['gluteo'], mat: [{ t: 'polea', torre: [210, 40] }, { t: 'cable', anclaje: [204, 196], en: 'tobilloN' }],
    k: [
      { cadera: [112, 116], tronco: 16, pieN: [114, T], pieF: [114, T], manoN: [200, 110], manoF: [202, 112], codo: [0, 1] },
      { cadera: [112, 116], tronco: 22, pieN: [62, 162], puntaPieN: 70, pieF: [114, T], rodillaN: [0, 1], manoN: [200, 110], manoF: [202, 112], codo: [0, 1] },
    ],
  },
  'Flexión de cadera con goma': {
    musc: ['cuadriceps'], mat: [{ t: 'goma', desde: [24, 198], en: 'tobilloN' }],
    k: [
      { ...PIE, manoN: CA(9, -7), manoF: CA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } },
      { ...PIE, pieN: [146, 158], rodillaN: [1, -0.3], puntaPieN: 25, manoN: CA(9, -7), manoF: CA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } },
    ],
  },
  'Paso de monstruo con goma': {
    vista: 'frente', musc: ['abductores', 'gluteo'], mat: [{ t: 'goma', desde: 'tobilloN', en: 'tobilloF' }],
    tramo: 600,
    k: [
      { ...PIE_FRENTE, cadera: [120, 124], pieN: [104, T], pieF: [136, T], rodilla: [0.4, -0.2], manoN: CA(-16, 0), manoF: CA(16, 0), codo: [1, 0.2] },
      { ...PIE_FRENTE, cadera: [112, 124], pieN: [84, T], pieF: [136, T], rodilla: [0.4, -0.2], manoN: CA(-16, 0), manoF: CA(16, 0), codo: [1, 0.2] },
    ],
  },
};
