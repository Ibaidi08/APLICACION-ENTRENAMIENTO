// Posiciones clave de cada ejercicio para el modelo animado (ver lib/modelo.js).
// Suelo en y=205; tobillo apoyado en y=198. El muñeco mira a la derecha (+x).
// Las posiciones de pie se construyen desde el suelo con ángulos (tibia, muslo) y se resuelven para que
// la carga quede sobre el medio pie, como en una técnica correcta.
import { L, TOBILLO, ik, hombroDe } from './modelo.js';

const rad = (g) => (g * Math.PI) / 180;
const gra = (r) => (r * 180) / Math.PI;
const HOMBRO = (dx, dy) => ({ de: 'hombro', d: [dx, dy] });
const CADERA = (dx, dy) => ({ de: 'cadera', d: [dx, dy] });

// Rodilla a partir del tobillo y la inclinación de la tibia (grados desde la vertical, + = rodilla adelantada).
const rodillaDe = (tob, tibia) => [tob[0] + L.pierna * Math.sin(rad(tibia)), tob[1] - L.pierna * Math.cos(rad(tibia))];
// Cadera a partir de la rodilla y el muslo (grados desde la vertical, + = cadera atrás).
const caderaDe = (rod, muslo) => [rod[0] - L.muslo * Math.sin(rad(muslo)), rod[1] - L.muslo * Math.cos(rad(muslo))];
// Inclinación del tronco para que un punto del hombro (desplazado dx) quede en la vertical de x.
const troncoHacia = (cad, x, dx = 0) => gra(Math.asin(Math.max(-1, Math.min(1, (x - dx - cad[0]) / L.tronco))));
// Cadera y tronco cuando el hombro tiene que estar en un sitio concreto (p. ej. brazos rectos sobre la barra).
function porHombro(tob, tibia, hombro) {
  const rod = rodillaDe(tob, tibia);
  const [cad] = ik(rod, hombro, L.muslo, L.tronco, [-1, -0.2]);
  return { cadera: cad, tronco: gra(Math.atan2(hombro[0] - cad[0], cad[1] - hombro[1])) };
}

// ---------- Sentadilla con barra (barra alta sobre el medio pie) ----------
const SENT_T = [110, TOBILLO];
const MEDIO_PIE = SENT_T[0] + 5;
const sent = (tibia, muslo) => {
  const cad = caderaDe(rodillaDe(SENT_T, tibia), muslo);
  return { cadera: cad, tronco: troncoHacia(cad, MEDIO_PIE, -6), pieN: SENT_T, pieF: [SENT_T[0] + 3, TOBILLO], manoN: HOMBRO(-3, -2), manoF: HOMBRO(0, -2), codo: [-1, 0.7], esc: { brazo: 0.8 } };
};

// ---------- Peso muerto (barra pegada a las piernas, en vertical sobre el medio pie, brazos rectos) ----------
const PM_T = [108, TOBILLO];
const PM_X = PM_T[0] + 5;
const pm = (tibia, barraY, delante = 3) => {
  const mano = [PM_X, barraY];
  const hombro = [PM_X + delante, barraY - Math.sqrt(56 * 56 - delante * delante) + 0.5];
  return { ...porHombro(PM_T, tibia, hombro), pieN: PM_T, pieF: [PM_T[0] + 3, TOBILLO], manoN: mano, manoF: [mano[0] + 2, mano[1]], codo: [-0.3, 1] };
};

// ---------- Press banca (tumbado, pies en el suelo, barra del pecho a encima de los hombros) ----------
const BANCO_Y = 162;
const pbBase = { cadera: [80, BANCO_Y - 11], tronco: 90, cabeza: 0, pieN: [44, TOBILLO], pieF: [48, TOBILLO], rodilla: [0.2, -1], codo: [-0.2, 1] };
const hombroPB = hombroDe(pbBase.cadera, 90);

// ---------- Flexiones (cuerpo en línea recta, pivota sobre las puntas de los pies) ----------
const flex = (hombroY) => {
  const tob = [24, 187.5];
  const largo = L.pierna + L.muslo + L.tronco;
  const dy = hombroY - tob[1];
  const dx = Math.sqrt(largo * largo - dy * dy);
  const t = (L.pierna + L.muslo) / largo;
  const cad = [tob[0] + dx * t, tob[1] + dy * t];
  return { cadera: cad, tronco: gra(Math.atan2(dx, -dy)), pieN: tob, pieF: [tob[0] + 2, tob[1]], puntaPie: 62, manoN: [150, 200], manoF: [152, 200] };
};

export const MODELOS = {
  'Sentadilla con barra': {
    musc: ['muslo', 'gluteo'],
    mat: [{ t: 'barra', en: HOMBRO(-6, -2), r: 22 }],
    tramo: 900,
    k: [sent(3, 2), sent(22, 52), sent(36, 98)],
  },
  'Peso muerto': {
    musc: ['gluteo', 'tronco', 'muslo'],
    mat: [{ t: 'barra' }],
    tramo: 900,
    k: [pm(9, 183, 4), pm(1, 152, 2), { cadera: [107, 114.5], tronco: -2, pieN: PM_T, pieF: [PM_T[0] + 3, TOBILLO], manoN: [111, 121], manoF: [113, 121], codo: [-0.3, 1] }],
  },
  'Press banca con barra': {
    musc: ['tronco', 'brazo'],
    mat: [{ t: 'banco', p: [58, BANCO_Y], w: 100 }, { t: 'barra' }],
    k: [
      { ...pbBase, manoN: [hombroPB[0], hombroPB[1] - 52], manoF: [hombroPB[0] + 2, hombroPB[1] - 52], esc: { brazo: 0.93 } },
      { ...pbBase, manoN: [hombroPB[0] - 11, hombroPB[1] - 17], manoF: [hombroPB[0] - 9, hombroPB[1] - 17], esc: { brazo: 0.55 }, codo: [-0.1, 1] },
    ],
  },
  Flexiones: {
    musc: ['tronco', 'brazo'],
    k: [
      { ...flex(145), codo: [-1, -0.6] },
      { ...flex(183), codo: [-1, -0.6], esc: { brazo: 0.8 } },
    ],
  },
  Dominadas: {
    musc: ['tronco', 'brazo'],
    mat: [{ t: 'barraFija', p: [120, 12] }],
    k: [
      { cadera: [122, 114], tronco: -5, pieN: [104, 186], pieF: [108, 186], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, 12], manoF: [121, 12], codo: [0.3, 1], esc: { brazo: 0.95 } },
      { cadera: [123, 79], tronco: -16, cabeza: 10, pieN: [108, 152], pieF: [112, 152], puntaPie: 55, rodilla: [1, 0.2], manoN: [119, 12], manoF: [121, 12], codo: [0.6, 1], esc: { brazo: 0.85 } },
    ],
  },
  'Zancada': {
    musc: ['muslo', 'gluteo'],
    k: [
      { cadera: [107, 127], tronco: 2, pieN: [150, TOBILLO], pieF: [71, 188], puntaPieF: 55, rodillaF: [0.3, 1], manoN: CADERA(9, -7), manoF: CADERA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } },
      { cadera: [111, 156], tronco: 2, pieN: [150, TOBILLO], pieF: [71, 188], puntaPieF: 55, rodillaF: [0.3, 1], manoN: CADERA(9, -7), manoF: CADERA(11, -7), codo: [-1, 0.2], esc: { brazo: 0.85 } },
    ],
  },
};
