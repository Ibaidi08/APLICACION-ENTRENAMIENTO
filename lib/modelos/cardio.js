// Cardio, funcional, pliometría, kettlebell y cargada de potencia.
import { T, H, CA, sentadilla, bisagra, COLG, PIE, PIE_FRENTE, con, mover } from './base.js';

// ---------- Marcha y carrera (de lado, en bucle) ----------
// Cuatro posiciones: apoyo N, vuelo/balanceo de F, apoyo F, balanceo de N.
// Los brazos van al revés que las piernas.
function zancada({ cad = [110, 111], tr = 10, del = 18, atras = [-30, -32], rec = [2, -48], sube = 3, brazoDel, brazoAtras, brazoMedio, dy = 0, extra = {} }) {
  const [x, y] = cad;
  const apoyo = (a, b, brDel, brAtr) => ({
    cadera: [x, y], tronco: tr,
    [`pie${a}`]: [x + del, T], [`pie${b}`]: [x + atras[0], T + atras[1]],
    [`puntaPie${a}`]: 0, [`puntaPie${b}`]: atras[1] > -4 ? 30 : 10,
    rodilla: [1, 0.3], [`mano${b}`]: brDel, [`mano${a}`]: brAtr, ...extra,
  });
  const vuelo = (a, b) => ({
    cadera: [x, y - sube], tronco: tr,
    [`pie${a}`]: [x - 6, T], [`pie${b}`]: [x + rec[0], T + rec[1]],
    [`puntaPie${a}`]: 20, [`puntaPie${b}`]: 0,
    rodilla: [1, 0.1], manoN: brazoMedio, manoF: brazoMedio, ...extra,
  });
  const k = [apoyo('N', 'F', brazoDel, brazoAtras), vuelo('N', 'F'), apoyo('F', 'N', brazoDel, brazoAtras), vuelo('F', 'N')];
  return dy ? k.map((p) => mover(p, 0, dy)) : k;
}
const CORRER = { brazoDel: H(17, 33), brazoAtras: H(-15, 37), brazoMedio: H(2, 40), extra: { codo: [-0.6, 1] } };
const correr = (op = {}) => zancada({ cad: [110, 111], tr: 9, del: 18, atras: [-32, -34], rec: [4, -46], sube: 4, ...CORRER, ...op });
const trotar = (op = {}) => zancada({ cad: [110, 112], tr: 5, del: 14, atras: [-24, -22], rec: [2, -30], sube: 2, ...CORRER, ...op });
const caminar = (op = {}) => zancada({ cad: [110, 114], tr: 2, del: 17, atras: [-15, -2], rec: [4, -10], sube: 0, brazoDel: H(9, 54), brazoAtras: H(-7, 55), brazoMedio: H(2, 55.5), extra: { codo: [-0.3, 1] }, ...op });
const CINTA = { t: 'cinta', x: 28, w: 150 };

// ---------- Pedaleo ----------
function pedaleo(eje, r, n = 8, extra = () => ({})) {
  const k = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const p = (fase) => [eje[0] + r * Math.cos(a + fase), eje[1] + r * Math.sin(a + fase) - 4];
    k.push({ pieN: p(0), pieF: p(Math.PI), puntaPie: 8, rodilla: [1, -0.4], ...extra(a, i) });
  }
  return k;
}
const BICI = { cadera: [94, 112], tronco: 32, manoN: [146, 98], manoF: [148, 98], codo: [0, 1] };

// ---------- Saltos ----------
const ARR = { manoN: H(6, -55), manoF: H(8, -55), codo: [0, -1] };
const ATRAS = { manoN: H(-24, 44), manoF: H(-22, 44), codo: [-1, 0.2] };
const DEL = { manoN: H(46, -8), manoF: H(48, -8), codo: [0, 1] };

// ---------- Kettlebell ----------
const KB_MANO = { t: 'kettlebell', en: { de: 'manoN', d: [-2, -4] } };
const RACK = { manoN: H(13, 16), manoF: H(15, 16), codo: [0, 1], esc: { brazo: 0.8 } };
const SWING_ABAJO = { ...bisagra(12, 150, { cargaX: 99 }), manoF: undefined };

// ---------- Neumático (gira sobre su borde lejano, en x=196) ----------
const rueda = (a) => { const r = (a * Math.PI) / 180; return { '1.cx': 196 - 35 * Math.cos(r), '1.cy': 196 - 35 * Math.sin(r), '1.ang': -a }; };

// ---------- Mazo ----------
const MAZO = (ang) => ({ '0.ang': ang });

export const CARDIO = {
  // ---------- Cardio ----------
  'Correr en cinta': { musc: ['cuadriceps', 'gluteo', 'gemelo'], mat: [CINTA], bucle: true, tramo: 190, k: correr({ dy: -9 }) },
  'Trotar en cinta': { musc: ['cuadriceps', 'gluteo', 'gemelo'], mat: [CINTA], bucle: true, tramo: 250, k: trotar({ dy: -9 }) },
  'Caminar en cinta': { musc: ['cuadriceps', 'gluteo', 'gemelo'], mat: [CINTA], bucle: true, tramo: 330, k: caminar({ dy: -9 }) },
  'Trail running': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, tramo: 220,
    mat: [{ t: 'caja', p: [-10, 199], w: 260, h: 6 }],
    k: correr({ tr: 14, dy: -6 }),
  },
  'Bicicleta estática': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, lineal: true, tramo: 110,
    mat: [{ t: 'bici', eje: [122, 166], sillin: [92, 119], manillar: [148, 96], rueda: [168, 172], rr: 18 }],
    k: pedaleo([122, 166], 15, 8, () => BICI).map((p) => ({ ...BICI, ...p })),
  },
  'Air bike': {
    musc: ['cuadriceps', 'gluteo', 'hombro', 'espalda'], bucle: true, lineal: true, tramo: 100,
    mat: [
      { t: 'bici', eje: [122, 166], sillin: [92, 119], manillar: [140, 150], rueda: [176, 160], rr: 27 },
      { t: 'cable', anclaje: [136, 160], en: 'manoN' }, { t: 'cable', anclaje: [136, 160], en: 'manoF', capa: 'fondo' },
    ],
    k: pedaleo([122, 166], 15, 8, (a) => ({ ...BICI, tronco: 26, manoN: [146 + 12 * Math.cos(a), 100], manoF: [146 - 12 * Math.cos(a), 100], codo: [-0.3, 1] })),
  },
  'Remoergómetro': {
    musc: ['espalda', 'cuadriceps', 'gluteo', 'biceps'], tramo: 650, pausa: 120,
    mat: [{ t: 'remoErgo' }, { t: 'cable', anclaje: [196, 168], en: 'manoN' }],
    k: [
      { cadera: [120, 178], tronco: 24, pieN: [166, 184], pieF: [168, 184], puntaPie: -25, rodilla: [0.3, -1], manoN: [174, 156], manoF: [176, 156], codo: [0, 1] },
      { cadera: [100, 178], tronco: 6, pieN: [166, 184], pieF: [168, 184], puntaPie: -15, rodilla: [0.2, -1], manoN: [148, 150], manoF: [150, 150], codo: [0, 1] },
      { cadera: [86, 178], tronco: -18, pieN: [166, 186], pieF: [168, 186], puntaPie: 0, rodilla: [0, -1], manoN: H(11, 24), manoF: H(13, 24), codo: [-1, 0.2] },
    ],
  },
  'Elíptica': {
    musc: ['cuadriceps', 'gluteo', 'hombro'], bucle: true, tramo: 260,
    mat: [{ t: 'caja', p: [44, 194], w: 150 }, { t: 'maquina', tubos: [[[176, 196], [182, 92]]] }, { t: 'cable', anclaje: [180, 98], en: 'manoN' }, { t: 'cable', anclaje: [180, 98], en: 'manoF', capa: 'fondo' }],
    k: [[128, 178], [108, 186], [88, 180], [108, 172]].map((pN, i, arr) => {
      const pF = arr[(i + 2) % 4];
      const adelN = [1, 0, -1, 0][i];
      return { cadera: [108, 103], tronco: 6, pieN: pN, pieF: pF, puntaPie: 4, rodilla: [1, 0.2], manoN: H(26 - 10 * adelN, 26 + 6 * adelN), manoF: H(26 + 10 * adelN, 26 - 6 * adelN), codo: [-0.4, 1] };
    }),
  },
  'Escaladora': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, tramo: 380,
    mat: [{ t: 'escalones', x: 66 }],
    k: [
      { cadera: [92, 100], tronco: 10, pieN: [104, 162], pieF: [80, 180], rodilla: [1, 0], manoN: H(18, 42), manoF: H(20, 42), codo: [-0.3, 1] },
      { cadera: [100, 82], tronco: 8, pieN: [104, 162], pieF: [96, 150], rodilla: [1, 0], manoN: H(18, 42), manoF: H(20, 42), codo: [-0.3, 1] },
      { cadera: [92, 100], tronco: 10, pieF: [104, 162], pieN: [80, 180], rodilla: [1, 0], manoN: H(18, 42), manoF: H(20, 42), codo: [-0.3, 1] },
      { cadera: [100, 82], tronco: 8, pieF: [104, 162], pieN: [96, 150], rodilla: [1, 0], manoN: H(18, 42), manoF: H(20, 42), codo: [-0.3, 1] },
    ],
  },
  'Comba': {
    vista: 'frente', musc: ['gemelo', 'hombro'], bucle: true, lineal: true, tramo: 160,
    mat: [{ t: 'comba', y: 20 }],
    k: [
      { ...PIE_FRENTE, cadera: [120, 116], pieN: [115, T], pieF: [125, T], puntaPie: 0, manoN: H(-28, 44), manoF: H(28, 44), codo: [1, 0.2], mv: { '0.y': -40 } },
      { ...PIE_FRENTE, cadera: [120, 108], pieN: [115, 192], pieF: [125, 192], puntaPie: 20, manoN: H(-28, 44), manoF: H(28, 44), codo: [1, 0.2], mv: { '0.y': 150 } },
      { ...PIE_FRENTE, cadera: [120, 104], pieN: [115, 188], pieF: [125, 188], puntaPie: 20, manoN: H(-28, 44), manoF: H(28, 44), codo: [1, 0.2], mv: { '0.y': 315 } },
      { ...PIE_FRENTE, cadera: [120, 112], pieN: [115, T], pieF: [125, T], puntaPie: 0, manoN: H(-28, 44), manoF: H(28, 44), codo: [1, 0.2], mv: { '0.y': 150 } },
    ],
  },
  'Jumping jacks': {
    vista: 'frente', musc: ['gemelo', 'hombro', 'abductores'], bucle: true, tramo: 330,
    k: [
      { ...PIE_FRENTE, cadera: [120, 114], pieN: [113, T], pieF: [127, T], manoN: H(-19, 55), manoF: H(19, 55), codo: [1, 0.3] },
      { ...PIE_FRENTE, cadera: [120, 112], pieN: [92, T], pieF: [148, T], manoN: H(-36, -42), manoF: H(36, -42), codo: [1, -0.3] },
    ],
  },
  'Boxeo de sombra': {
    musc: ['hombro', 'abdomen', 'triceps'], bucle: true, tramo: 240,
    k: (() => {
      const base = { cadera: [108, 118], tronco: 6, pieN: [128, T], pieF: [92, T], puntaPieF: 18, rodilla: [1, 0.2], manoN: H(15, -5), manoF: H(9, -1), codo: [0.3, 1] };
      return [base, { ...base, manoN: H(56, -6), codo: [0, 1] }, base, { ...base, cadera: [112, 118], tronco: 12, manoF: H(57, -4), codoF: [0, 1] }];
    })(),
  },
  'Natación crol': {
    musc: ['espalda', 'hombro', 'triceps'], bucle: true, tramo: 300,
    mat: [{ t: 'agua', y: 142 }],
    k: [[55, 2], [24, 46], [-46, 16], [10, -30]].map((m, i, arr) => {
      const f = arr[(i + 2) % 4];
      return { cadera: [76, 150], tronco: 90, cabeza: i % 2 ? -10 : 8, pieN: CA(-84, i % 2 ? -8 : 6), pieF: CA(-84, i % 2 ? 6 : -8), puntaPie: 170, manoN: H(m[0], m[1]), manoF: H(f[0], f[1]), codo: [0, 1] };
    }),
  },
  'Sprint con trineo': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, tramo: 230,
    mat: [{ t: 'trineo', x: 156, palo: [162, 118] }],
    k: [
      { cadera: [96, 126], tronco: 46, pieN: [106, T], pieF: [60, 186], puntaPieF: 40, rodilla: [1, 0.2], manoN: [162, 118], manoF: [164, 118], codo: [0, 1] },
      { cadera: [96, 123], tronco: 46, pieN: [86, T], pieF: [104, 168], puntaPieN: 30, rodilla: [1, 0.2], manoN: [162, 118], manoF: [164, 118], codo: [0, 1] },
      { cadera: [96, 126], tronco: 46, pieF: [106, T], pieN: [60, 186], puntaPieN: 40, rodilla: [1, 0.2], manoN: [162, 118], manoF: [164, 118], codo: [0, 1] },
      { cadera: [96, 123], tronco: 46, pieF: [86, T], pieN: [104, 168], puntaPieF: 30, rodilla: [1, 0.2], manoN: [162, 118], manoF: [164, 118], codo: [0, 1] },
    ],
  },

  // ---------- Funcional ----------
  'Burpees': {
    musc: ['cuadriceps', 'pecho', 'hombro', 'abdomen'], bucle: true, tramo: 380,
    k: (() => {
      const agach = { ...sentadilla(34, 108, { dx: 22 }), manoN: [142, 200], manoF: [144, 200], codo: [0.3, 1] };
      return [
        con(PIE, { tronco: 2 }),
        agach,
        { cadera: [96, 175], tronco: 95, pieN: [24, 188], pieF: [26, 188], puntaPie: 62, manoN: [146, 200], manoF: [148, 200], codo: [-0.2, 1] },
        agach,
        { ...mover(PIE, 0, -16), puntaPie: 40, ...ARR },
      ];
    })(),
  },
  'Escaladores (mountain climbers)': {
    musc: ['abdomen', 'hombro', 'cuadriceps'], bucle: true, tramo: 240,
    k: [
      { cadera: [102, 168], tronco: 96, pieN: [122, 186], pieF: [26, 188], puntaPieF: 62, rodillaN: [0.4, 1], manoN: [156, 200], manoF: [158, 200], codo: [-0.2, 1] },
      { cadera: [102, 168], tronco: 96, pieF: [122, 186], pieN: [26, 188], puntaPieN: 62, rodillaF: [0.4, 1], manoN: [156, 200], manoF: [158, 200], codo: [-0.2, 1] },
    ],
  },
  'Paseo del granjero': {
    musc: ['antebrazo', 'hombro', 'abdomen', 'gluteo'], mat: [{ t: 'mancuerna', lado: 'ambos' }], bucle: true, tramo: 360,
    k: caminar({ brazoDel: H(2, 55.5), brazoAtras: H(1, 55.5), brazoMedio: H(1.5, 55.5), del: 14, atras: [-13, -2] }),
  },
  'Cuerdas de batida (battle ropes)': {
    musc: ['hombro', 'abdomen', 'antebrazo'], bucle: true, tramo: 200,
    mat: [{ t: 'cuerda', anclaje: [236, 202], en: 'manoN', onda: 10 }, { t: 'cuerda', anclaje: [236, 202], en: 'manoF', onda: 10, capa: 'fondo' }],
    k: [
      { ...sentadilla(22, 52, { x: 96, dx: 30 }), manoN: H(42, 6), manoF: H(42, 34), codo: [-0.3, 1], mv: { '0.onda': 18, '1.onda': -6 } },
      { ...sentadilla(22, 52, { x: 96, dx: 30 }), manoN: H(42, 34), manoF: H(42, 6), codo: [-0.3, 1], mv: { '0.onda': -6, '1.onda': 18 } },
    ],
  },
  'Empuje de trineo': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, tramo: 420,
    mat: [{ t: 'trineo', x: 150, palo: [156, 132] }],
    k: [
      { cadera: [90, 134], tronco: 58, pieN: [102, T], pieF: [52, 188], puntaPieF: 40, rodilla: [1, 0.2], manoN: [156, 132], manoF: [158, 132], codo: [0, 1] },
      { cadera: [90, 132], tronco: 58, pieN: [80, T], pieF: [98, 174], puntaPieN: 30, rodilla: [1, 0.2], manoN: [156, 132], manoF: [158, 132], codo: [0, 1] },
      { cadera: [90, 134], tronco: 58, pieF: [102, T], pieN: [52, 188], puntaPieN: 40, rodilla: [1, 0.2], manoN: [156, 132], manoF: [158, 132], codo: [0, 1] },
      { cadera: [90, 132], tronco: 58, pieF: [80, T], pieN: [98, 174], puntaPieF: 30, rodilla: [1, 0.2], manoN: [156, 132], manoF: [158, 132], codo: [0, 1] },
    ],
  },
  'Volteo de neumático': {
    musc: ['gluteo', 'cuadriceps', 'espalda', 'hombro'], tramo: 800,
    mat: [{ t: 'caja', p: [0, 205], w: 1, h: 0 }, { t: 'neumatico', p: [161, 196], w: 70 }],
    k: [
      { cadera: [94, 164], tronco: 52, pieN: [104, T], pieF: [100, T], rodilla: [1, -0.1], manoN: [128, 190], manoF: [130, 190], codo: [0, 1], mv: rueda(0) },
      { cadera: [116, 120], tronco: 26, pieN: [120, T], pieF: [98, T], puntaPieF: 20, rodilla: [1, 0.2], manoN: [164, 128], manoF: [166, 128], codo: [-0.2, 1], mv: rueda(62) },
      { cadera: [132, 124], tronco: 30, pieN: [152, T], pieF: [104, 190], puntaPieF: 40, rodilla: [1, 0.2], manoN: [180, 124], manoF: [182, 124], codo: [0, 1], mv: rueda(82) },
    ],
  },
  'Arrastre de trineo a cuatro patas': {
    musc: ['hombro', 'abdomen', 'cuadriceps'], bucle: true, tramo: 420,
    mat: [{ t: 'trineo', x: 0 }, { t: 'cable', anclaje: [36, 188], en: 'cadera' }],
    k: [
      { cadera: [96, 154], tronco: 80, pieN: [70, T], pieF: [84, T], rodilla: [1, 0.3], manoN: [158, 200], manoF: [140, 200], codo: [-0.2, 1] },
      { cadera: [96, 154], tronco: 80, pieN: [84, T], pieF: [70, T], rodilla: [1, 0.3], manoN: [140, 200], manoF: [158, 200], codo: [-0.2, 1] },
    ],
  },
  'Lanzamiento de balón al suelo (slam)': {
    musc: ['abdomen', 'espalda', 'hombro'], mat: [{ t: 'balon', r: 11, dy: -4 }], tramo: 420, pausa: 220,
    k: [
      { ...mover(PIE, 0, -4), tronco: -4, puntaPie: 22, manoN: H(2, -56), manoF: H(4, -56), codo: [0, -1] },
      { ...sentadilla(30, 92, { dx: 36 }), manoN: [146, 184], manoF: [148, 184], codo: [0, 1] },
    ],
  },
  'Golpes con mazo': {
    musc: ['abdomen', 'espalda', 'hombro', 'antebrazo'], tramo: 520, pausa: 160,
    mat: [{ t: 'mazo', ang: -110 }, { t: 'neumatico', p: [186, 196], w: 70 }],
    k: [
      { cadera: [106, 116], tronco: -6, pieN: [124, T], pieF: [94, T], manoN: H(-6, -50), manoF: H(-4, -44), codo: [0, -1], mv: MAZO(-115) },
      { cadera: [108, 132], tronco: 34, pieN: [124, T], pieF: [94, T], rodilla: [1, 0.2], manoN: [148, 162], manoF: [144, 160], codo: [0, 1], mv: MAZO(58) },
    ],
  },

  // ---------- Pliometría ----------
  'Saltos al cajón': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], mat: [{ t: 'caja', p: [142, 168], w: 56 }], tramo: 340, pausa: 300,
    k: [
      { ...mover(PIE, -20, 0), ...COLG },
      { ...sentadilla(26, 72, { x: 90, dx: 16 }), ...ATRAS },
      { cadera: [124, 96], tronco: 18, pieN: [122, 152], pieF: [125, 152], puntaPie: 20, rodilla: [1, -0.2], manoN: H(36, -34), manoF: H(38, -34), codo: [0, -1] },
      mover({ ...sentadilla(26, 66, { x: 162, dx: 12 }), ...DEL }, 0, -37),
      { ...mover(PIE, 54, -37), ...COLG },
    ],
  },
  'Sentadilla con salto': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, tramo: 330,
    k: [
      { ...PIE, ...COLG },
      { ...sentadilla(30, 86, { dx: 18 }), ...ATRAS },
      { ...mover(PIE, 0, -22), puntaPie: 40, ...ARR },
      { ...sentadilla(14, 30, { dx: 8 }), manoN: H(24, 40), manoF: H(26, 40), codo: [0, 1] },
    ],
  },
  'Zancada con salto': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], bucle: true, tramo: 300,
    k: [
      { cadera: [111, 154], tronco: 4, pieN: [150, T], pieF: [72, 188], puntaPieF: 55, rodillaF: [0.3, 1], rodillaN: [1, 0], manoF: H(18, 34), manoN: H(-14, 38), codo: [-0.6, 1] },
      { cadera: [111, 108], tronco: 4, pieN: [126, 174], pieF: [96, 174], puntaPie: 20, rodilla: [1, 0.2], manoN: H(2, 40), manoF: H(2, 40), codo: [-0.6, 1] },
      { cadera: [111, 154], tronco: 4, pieF: [150, T], pieN: [72, 188], puntaPieN: 55, rodillaN: [0.3, 1], rodillaF: [1, 0], manoN: H(18, 34), manoF: H(-14, 38), codo: [-0.6, 1] },
      { cadera: [111, 108], tronco: 4, pieF: [126, 174], pieN: [96, 174], puntaPie: 20, rodilla: [1, 0.2], manoN: H(2, 40), manoF: H(2, 40), codo: [-0.6, 1] },
    ],
  },
  'Salto lateral (bound)': {
    vista: 'frente', musc: ['gluteo', 'cuadriceps', 'abductores'], bucle: true, tramo: 330,
    k: [
      { cadera: [84, 136], tronco: -14, pieN: [70, T], pieF: [96, 184], rodillaF: [-1, 0.6], rodilla: [1, -0.2], manoN: H(10, 40), manoF: H(30, 34), codo: [1, 0.3] },
      { cadera: [120, 100], tronco: 0, pieN: [110, 176], pieF: [130, 176], rodilla: [1, -0.2], manoN: H(-34, 30), manoF: H(34, 30), codo: [1, 0.3] },
      { cadera: [156, 136], tronco: 14, pieF: [170, T], pieN: [144, 184], rodillaN: [1, 0.6], rodilla: [1, -0.2], manoF: H(-10, 40), manoN: H(-30, 34), codo: [1, 0.3] },
      { cadera: [120, 100], tronco: 0, pieN: [110, 176], pieF: [130, 176], rodilla: [1, -0.2], manoN: H(-34, 30), manoF: H(34, 30), codo: [1, 0.3] },
    ],
  },
  'Salto con rodillas al pecho': {
    musc: ['cuadriceps', 'gluteo', 'abdomen'], bucle: true, tramo: 340,
    k: [
      { ...sentadilla(26, 72, { dx: 14 }), ...ATRAS },
      { cadera: [110, 96], tronco: 6, pieN: [108, 136], pieF: [111, 136], puntaPie: 10, rodilla: [1, -1], manoN: H(30, 22), manoF: H(32, 22), codo: [0, 1] },
    ],
  },
  'Salto de longitud sin carrera': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], tramo: 360, pausa: 300,
    k: [
      { ...mover(PIE, -60, 0), ...ARR },
      { ...sentadilla(28, 84, { x: 50, dx: 20 }), ...ATRAS },
      { cadera: [114, 98], tronco: 28, pieN: [140, 140], pieF: [143, 140], puntaPie: -10, rodilla: [1, -0.6], manoN: H(44, -12), manoF: H(46, -12), codo: [0, 1] },
      { ...sentadilla(32, 96, { x: 172, dx: 20 }), ...DEL },
    ],
  },
  'Saltos de vallas': {
    musc: ['cuadriceps', 'gluteo', 'gemelo'], mat: [{ t: 'valla', x: 120, h: 30 }], tramo: 330, pausa: 120,
    k: [
      { ...sentadilla(22, 60, { x: 70, dx: 12 }), ...ATRAS },
      { cadera: [118, 96], tronco: 10, pieN: [120, 150], pieF: [123, 150], puntaPie: 10, rodilla: [1, -0.5], manoN: H(34, 14), manoF: H(36, 14), codo: [0, 1] },
      { ...sentadilla(22, 60, { x: 166, dx: 12 }), ...DEL },
    ],
  },
  'Saltos laterales a una pierna': {
    vista: 'frente', musc: ['gemelo', 'cuadriceps', 'gluteo'], mat: [{ t: 'valla', x: 120, h: 3 }], tramo: 300, pausa: 100,
    k: [
      { cadera: [102, 120], tronco: -6, pieN: [96, T], pieF: [112, 170], rodillaF: [1, -0.3], rodillaN: [1, -0.1], manoN: H(-26, 42), manoF: H(26, 42), codo: [1, 0.3] },
      { cadera: [120, 104], tronco: 0, pieN: [118, 184], pieF: [134, 160], rodillaF: [1, -0.3], rodillaN: [1, -0.1], manoN: H(-28, 38), manoF: H(28, 38), codo: [1, 0.3] },
      { cadera: [138, 120], tronco: 6, pieN: [144, T], pieF: [160, 170], rodillaF: [1, -0.3], rodillaN: [1, -0.1], manoN: H(-26, 42), manoF: H(26, 42), codo: [1, 0.3] },
    ],
  },
  'Salto de estrella': {
    vista: 'frente', musc: ['cuadriceps', 'gluteo', 'hombro'], bucle: true, tramo: 400,
    k: [
      { cadera: [120, 144], tronco: 0, pieN: [106, T], pieF: [134, T], rodilla: [1, -0.6], manoN: H(-12, 50), manoF: H(12, 50), codo: [1, 0.3] },
      { cadera: [120, 94], tronco: 0, pieN: [86, 172], pieF: [154, 172], puntaPie: 10, manoN: H(-42, -38), manoF: H(42, -38), codo: [1, -0.3] },
    ],
  },

  // ---------- Kettlebell ----------
  'Swing con kettlebell': {
    musc: ['gluteo', 'isquios', 'lumbar'], mat: [{ t: 'kettlebell', ambas: true }], tramo: 520, pausa: 80,
    k: [
      { ...bisagra(12, 152, { cargaX: 98 }) },
      { ...PIE, tronco: -2, manoN: H(55, 6), manoF: H(55, 6), codo: [0, 1] },
    ],
  },
  'Levantamiento turco (Turkish get-up)': {
    musc: ['hombro', 'abdomen', 'gluteo'], mat: [{ t: 'kettlebell', en: { de: 'manoN', d: [0, -2] } }], tramo: 750, pausa: 350,
    k: [
      { cadera: [130, 192], tronco: -88, pieN: CA(40, 6), rodillaN: [0.4, -1], pieF: CA(82, 6), manoN: H(0, -56), codoN: [0, -1], manoF: [104, 200], codoF: [0, 1] },
      { cadera: [130, 190], tronco: -55, pieN: CA(40, 8), rodillaN: [0.4, -1], pieF: CA(82, 8), manoN: H(0, -56), codoN: [0, -1], manoF: [86, 200], codoF: [-1, 0.4] },
      { cadera: [130, 190], tronco: -32, pieN: CA(40, 8), rodillaN: [0.4, -1], pieF: CA(82, 8), manoN: H(0, -56), codoN: [0, -1], manoF: [90, 200], codoF: [-1, 0.2] },
      { cadera: [124, 154], tronco: 0, pieN: [164, T], rodillaN: [1, -0.5], pieF: [84, 194], puntaPieF: 70, rodillaF: [0.2, 1], manoN: H(0, -56), codoN: [0, -1], manoF: H(3, 55), codoF: [-0.3, 1] },
      { cadera: [140, 114], tronco: 0, pieN: [141, T], pieF: [144, T], manoN: H(0, -56), codoN: [0, -1], manoF: H(3, 55.5), codoF: [-0.3, 1] },
    ],
  },
  'Peso muerto a una pierna con kettlebell': {
    musc: ['isquios', 'gluteo', 'lumbar'], mat: [{ t: 'kettlebell' }], tramo: 1000,
    k: [
      { ...PIE, pieN: [110, T], pieF: [114, T], manoN: H(2, 55.5), manoF: H(3, 55.5), codo: [-0.3, 1] },
      { cadera: [104, 116], tronco: 80, pieN: [110, T], pieF: [22, 131], puntaPieF: 90, rodillaN: [1, 0], rodillaF: [0, 1], manoN: H(2, 55.5), manoF: H(4, 52), codo: [-0.3, 1] },
    ],
  },
  'Cargada con kettlebell': {
    musc: ['gluteo', 'isquios', 'hombro', 'antebrazo'], mat: [KB_MANO], tramo: 520, pausa: 300,
    k: [
      { ...SWING_ABAJO, manoF: H(3, 55.5) },
      { ...PIE, tronco: 0, ...RACK, manoF: H(3, 55.5), codoF: [-0.3, 1] },
    ],
  },
  'Arrancada con kettlebell': {
    musc: ['gluteo', 'isquios', 'hombro', 'espalda'], mat: [KB_MANO], tramo: 600, pausa: 300,
    k: [
      { ...SWING_ABAJO, manoF: H(3, 55.5) },
      { ...PIE, tronco: 0, manoN: H(16, -40), codoN: [-1, 0.2], manoF: H(3, 55.5), codoF: [-0.3, 1] },
      { ...PIE, tronco: 0, manoN: H(1, -56), codoN: [0, -1], manoF: H(3, 55.5), codoF: [-0.3, 1] },
    ],
  },
  'Molino con kettlebell': {
    vista: 'frente', musc: ['abdomen', 'hombro', 'isquios'], mat: [{ t: 'kettlebell', en: 'manoF' }], tramo: 1100,
    k: [
      { cadera: [122, 114], tronco: 0, pieN: [104, T], pieF: [140, T], manoN: H(-19, 55), manoF: H(17, -56), codoN: [1, 0.3], codoF: [1, -0.1] },
      { cadera: [132, 120], tronco: -58, pieN: [104, T], pieF: [140, T], rodillaN: [1, -0.2], manoN: [104, 176], manoF: H(40, -42), codoN: [1, 0.3], codoF: [1, -0.1] },
    ],
  },
  'Halo con kettlebell': {
    vista: 'frente', musc: ['hombro', 'abdomen'], mat: [{ t: 'kettlebell', ambas: true, arriba: true }], bucle: true, tramo: 380,
    k: [[-20, -18], [0, -30], [20, -18], [0, -4]].map(([x, y]) => ({ ...PIE_FRENTE, manoN: H(x - 5, y), manoF: H(x + 5, y), codo: [1, 0.6] })),
  },
  'Ocho con kettlebell': {
    vista: 'frente', musc: ['abdomen', 'gluteo', 'antebrazo'], mat: [{ t: 'kettlebell', ambas: true }], bucle: true, tramo: 420,
    k: [[92, 168], [120, 176], [148, 168], [120, 176]].map(([x, y]) => ({ cadera: [120, 130], tronco: 0, pieN: [100, T], pieF: [140, T], rodilla: [1, -0.4], curva: 6, manoN: [x - 3, y], manoF: [x + 3, y], codo: [1, 0.4] })),
  },
  'Thruster con kettlebell': {
    musc: ['cuadriceps', 'gluteo', 'hombro', 'triceps'], mat: [{ t: 'kettlebell', ambas: true, arriba: true }], tramo: 650, pausa: 200,
    k: [
      { ...sentadilla(38, 102, { dx: 13 }), manoN: H(13, 6), manoF: H(15, 6), codo: [0.3, 1], esc: { brazo: 0.75 } },
      { ...PIE, tronco: 0, manoN: H(2, -55), manoF: H(4, -55), codo: [0, -1] },
    ],
  },

  // ---------- Barra ----------
  'Cargada de potencia (power clean)': {
    musc: ['gluteo', 'isquios', 'cuadriceps', 'espalda', 'hombro'], mat: [{ t: 'barra', en: 'manoN' }], tramo: 480, pausa: 280,
    k: [
      { ...bisagra(20, 183, { cargaX: 115 }) },
      { ...bisagra(6, 150, { cargaX: 114 }) },
      { ...mover(PIE, 0, -6), tronco: -4, puntaPie: 26, encoger: 5, manoN: H(4, 54), manoF: H(6, 54), codo: [-0.3, 1] },
      { ...sentadilla(16, 34, { dx: 10 }), manoN: H(8, -3), manoF: H(10, -3), codo: [1, -0.5], esc: { brazo: 0.6 } },
    ],
  },
};
