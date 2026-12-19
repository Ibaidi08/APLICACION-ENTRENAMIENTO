// Valoración antropométrica: modo en casa (cinta y báscula) y modo laboratorio (perfil restringido ISAK).
import { edadDe } from '@/lib/zonas';

const C = (k, label, unidad, ayuda) => ({ k, label, unidad, ayuda });

export const CAMPOS_CASA = [
  C('peso', 'Peso', 'kg', 'Por la mañana, en ayunas, tras ir al baño y con poca ropa.'),
  C('talla', 'Talla', 'cm', 'Descalzo, de espaldas a la pared, talones juntos y mirando al frente.'),
  C('cuello', 'Cuello', 'cm', 'Justo debajo de la nuez, con la cinta horizontal.'),
  C('cintura', 'Cintura', 'cm', 'En la parte más estrecha entre las costillas y la cadera (o a la altura del ombligo), tras soltar el aire.'),
  C('cadera', 'Cadera', 'cm', 'En la parte más ancha de los glúteos, con los pies juntos.'),
  C('brazo_c', 'Brazo contraído', 'cm', 'Brazo doblado a 90° y bíceps apretado, en la parte más gruesa.'),
  C('muslo', 'Muslo', 'cm', 'A mitad de camino entre la ingle y la rodilla, de pie.'),
  C('pierna', 'Gemelo', 'cm', 'En la parte más gruesa del gemelo, de pie.'),
];

export const GRUPOS_ISAK = [
  { titulo: 'Básicas', campos: [C('peso', 'Peso', 'kg'), C('talla', 'Talla', 'cm')] },
  { titulo: 'Pliegues cutáneos', campos: [C('pl_triceps', 'Tríceps', 'mm'), C('pl_subescapular', 'Subescapular', 'mm'), C('pl_biceps', 'Bíceps', 'mm'), C('pl_cresta', 'Cresta ilíaca', 'mm'),
    C('pl_supraespinal', 'Supraespinal', 'mm'), C('pl_abdominal', 'Abdominal', 'mm'), C('pl_muslo', 'Muslo anterior', 'mm'), C('pl_pierna', 'Pierna medial', 'mm')] },
  { titulo: 'Perímetros', campos: [C('brazo_r', 'Brazo relajado', 'cm'), C('brazo_c', 'Brazo flexionado y contraído', 'cm'), C('cintura', 'Cintura (mínima)', 'cm'),
    C('cadera', 'Cadera (máxima)', 'cm'), C('muslo', 'Muslo medio', 'cm'), C('pierna', 'Pierna (máxima)', 'cm')] },
  { titulo: 'Diámetros', campos: [C('d_humero', 'Húmero (biepicondilar)', 'cm'), C('d_femur', 'Fémur (bicondilar)', 'cm'), C('d_muneca', 'Muñeca (biestiloideo)', 'cm')] },
];

const r1 = (x) => (x == null || Number.isNaN(x) ? null : Math.round(x * 10) / 10);
const ok = (...v) => v.every((x) => x != null && x !== '' && !Number.isNaN(Number(x)) && Number(x) > 0);

// Somatotipo antropométrico de Heath-Carter
export function somatotipo(d) {
  const out = {};
  if (ok(d.pl_triceps, d.pl_subescapular, d.pl_supraespinal, d.talla)) {
    const X = (d.pl_triceps + d.pl_subescapular + d.pl_supraespinal) * (170.18 / d.talla);
    out.endo = Math.max(0.1, -0.7182 + 0.1451 * X - 0.00068 * X ** 2 + 0.0000014 * X ** 3);
  }
  if (ok(d.d_humero, d.d_femur, d.brazo_c, d.pl_triceps, d.pierna, d.pl_pierna, d.talla)) {
    out.meso = Math.max(0.1, 0.858 * d.d_humero + 0.601 * d.d_femur + 0.188 * (d.brazo_c - d.pl_triceps / 10) + 0.161 * (d.pierna - d.pl_pierna / 10) - 0.131 * d.talla + 4.5);
  }
  if (ok(d.talla, d.peso)) {
    const hwr = d.talla / Math.cbrt(d.peso);
    out.hwr = hwr;
    out.ecto = hwr >= 40.75 ? 0.732 * hwr - 28.58 : hwr > 38.25 ? 0.463 * hwr - 17.63 : 0.1;
    out.ecto = Math.max(0.1, out.ecto);
  }
  if (out.endo != null && out.meso != null && out.ecto != null) {
    out.x = out.ecto - out.endo;
    out.y = 2 * out.meso - (out.endo + out.ecto);
    out.clase = clasificar(out.endo, out.meso, out.ecto);
  }
  return out;
}

// Categorías de Carter (13) según qué componente domina y por cuánto (diferencias ≥ 0,5).
function clasificar(en, me, ec) {
  const v = { endo: en, meso: me, ecto: ec };
  const N = { endo: 'endomorfo', meso: 'mesomorfo', ecto: 'ectomorfo' };
  const A = { endo: 'endo', meso: 'meso', ecto: 'ecto' };
  const orden = Object.keys(v).sort((a, b) => v[b] - v[a]);
  const [p, s, t] = orden;
  const igual = (a, b) => Math.abs(v[a] - v[b]) < 0.5;
  if (igual(p, s) && igual(s, t) && igual(p, t)) return { nombre: 'Central', dominante: null };
  if (igual(p, s)) return { nombre: `${cap(N[p]).replace(/o$/, 'o')}-${N[s]}`, dominante: p, mixto: [p, s] };
  if (igual(s, t)) return { nombre: `${cap(N[p])} balanceado`, dominante: p };
  return { nombre: `${cap(A[s])}-${N[p]}`, dominante: p };
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export const EXPLICA = {
  endo: 'Endomorfia: adiposidad relativa. Valores altos indican más grasa corporal y formas redondeadas.',
  meso: 'Mesomorfia: desarrollo músculo-esquelético relativo a la talla. Valores altos, cuerpo musculado y de huesos anchos.',
  ecto: 'Ectomorfia: linealidad relativa. Valores altos, cuerpo alargado y delgado, poca masa por centímetro de altura.',
};

export function calcular(d, perfil) {
  const hombre = perfil?.sexo !== 'mujer';
  const edad = edadDe(perfil?.fecha_nacimiento) || 30;
  const res = { indices: [] };
  const add = (label, valor, nota, unidad = '') => valor != null && res.indices.push({ label, valor: valor < 3 ? Math.round(valor * 100) / 100 : r1(valor), unidad, nota });
  if (ok(d.peso, d.talla)) {
    const imc = d.peso / (d.talla / 100) ** 2;
    add('IMC', imc, imc < 18.5 ? 'Bajo peso' : imc < 25 ? 'Normal' : imc < 30 ? 'Sobrepeso (en personas musculadas puede no indicar grasa)' : 'Obesidad', 'kg/m²');
  }
  if (ok(d.cintura, d.talla)) { const ict = d.cintura / d.talla; add('Índice cintura/talla', ict, ict < 0.5 ? 'Saludable (< 0,5)' : ict < 0.6 ? 'Riesgo aumentado' : 'Riesgo alto'); }
  if (ok(d.cintura, d.cadera)) { const icc = d.cintura / d.cadera; add('Índice cintura/cadera', icc, icc < (hombre ? 0.9 : 0.85) ? 'Saludable' : 'Riesgo cardiometabólico aumentado'); }
  // % graso
  const s6 = ok(d.pl_triceps, d.pl_subescapular, d.pl_supraespinal, d.pl_abdominal, d.pl_muslo, d.pl_pierna)
    ? d.pl_triceps + d.pl_subescapular + d.pl_supraespinal + d.pl_abdominal + d.pl_muslo + d.pl_pierna : null;
  const s8 = s6 != null && ok(d.pl_biceps, d.pl_cresta) ? s6 + d.pl_biceps + d.pl_cresta : null;
  if (s6 != null) { add('Σ 6 pliegues', s6, 'Mejor indicador para seguir la evolución', 'mm'); res.grasa = hombre ? 0.1051 * s6 + 2.585 : 0.1548 * s6 + 3.58; res.metodoGrasa = 'Yuhasz (6 pliegues)'; }
  if (s8 != null) add('Σ 8 pliegues', s8, null, 'mm');
  if (res.grasa == null && ok(d.pl_triceps, d.pl_subescapular, d.pl_supraespinal, d.pl_abdominal)) {
    const s4 = d.pl_triceps + d.pl_subescapular + d.pl_supraespinal + d.pl_abdominal;
    res.grasa = 0.153 * s4 + 5.783; res.metodoGrasa = 'Faulkner (4 pliegues)';
  }
  if (res.grasa == null && ok(d.cintura, d.cuello, d.talla) && (hombre || ok(d.cadera))) {
    res.grasa = hombre
      ? 495 / (1.0324 - 0.19077 * Math.log10(d.cintura - d.cuello) + 0.15456 * Math.log10(d.talla)) - 450
      : 495 / (1.29579 - 0.35004 * Math.log10(d.cintura + d.cadera - d.cuello) + 0.221 * Math.log10(d.talla)) - 450;
    res.metodoGrasa = 'Marina de EE. UU. (perímetros)';
  }
  if (res.grasa != null) {
    res.grasa = Math.max(3, res.grasa);
    const g = res.grasa;
    const cortes = hombre ? [6, 14, 18, 25] : [14, 21, 25, 32];
    res.grasaNivel = g < cortes[0] ? 'Muy bajo (nivel competición)' : g < cortes[1] ? 'Atlético' : g < cortes[2] ? 'En forma' : g < cortes[3] ? 'Normal' : 'Elevado';
    if (ok(d.peso)) { res.masaGrasa = (d.peso * g) / 100; res.masaLibre = d.peso - res.masaGrasa; }
  }
  // Masa muscular (Lee 2000)
  if (ok(d.talla, d.brazo_r, d.pl_triceps, d.muslo, d.pl_muslo, d.pierna, d.pl_pierna)) {
    const cag = d.brazo_r - (Math.PI * d.pl_triceps) / 10;
    const ctg = d.muslo - (Math.PI * d.pl_muslo) / 10;
    const ccg = d.pierna - (Math.PI * d.pl_pierna) / 10;
    res.masaMuscular = (d.talla / 100) * (0.00744 * cag ** 2 + 0.00088 * ctg ** 2 + 0.00441 * ccg ** 2) + 2.4 * (hombre ? 1 : 0) - 0.048 * edad + 7.8;
    if (ok(d.peso)) res.masaMuscularPct = (res.masaMuscular / d.peso) * 100;
  }
  res.soma = somatotipo(d);
  return res;
}
