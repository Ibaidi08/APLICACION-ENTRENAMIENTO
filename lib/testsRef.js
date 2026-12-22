// Valores de referencia, lectura del resultado y vídeo de ejemplo de cada test.
// Baremos orientativos para adultos activos (ACSM, Cooper Institute y literatura de readaptación).
import { edadDe } from '@/lib/zonas';

const yt = (id) => `https://www.youtube.com/watch?v=${id}`;
const COLORES = ['#EF4444', '#F59E0B', '#22C55E', '#0EA5E9'];
const NOMBRES = ['Bajo', 'Medio', 'Bueno', 'Excelente'];

// cortes ascendentes; mejor = 'mas' o 'menos'
function escala(v, cortes, mejor = 'mas') {
  if (v == null || Number.isNaN(v)) return null;
  let i = cortes.filter((c) => v >= c).length;
  if (mejor === 'menos') i = cortes.length - cortes.filter((c) => v > c).length;
  const n = Math.min(i, 3);
  return { txt: NOMBRES[n], color: COLORES[n], i: n };
}
const porSexo = (p, h, m) => (p?.sexo === 'mujer' ? m : p?.sexo === 'hombre' ? h : null);
const SIN_SEXO = { txt: 'Indica tu sexo en Mis datos para valorarlo', color: '#9CA3AF' };
const sexo = (p, h, m, v, mejor) => { const c = porSexo(p, h, m); return c ? escala(v, c, mejor) : SIN_SEXO; };
const lsiNivel = (d) => (d.izq && d.der ? escala(Math.min(d.izq, d.der) / Math.max(d.izq, d.der) * 100, [80, 90, 97]) : null);

// VO2máx con corrección por edad (−3 ml/kg/min por década a partir de 40)
function nivelVO2(v, p) {
  const e = edadDe(p?.fecha_nacimiento) || 30;
  const aj = Math.max(0, Math.floor((e - 30) / 10)) * 3;
  return sexo(p, [35 - aj, 43 - aj, 51 - aj], [29 - aj, 36 - aj, 43 - aj], v);
}
const REF_VO2 = 'VO₂máx (20–39 años) · Hombres: < 35 bajo · 35–42 medio · 43–50 bueno · > 50 excelente. Mujeres: < 29 · 29–35 · 36–42 · > 42. Restar ~3 por cada década desde los 40.';
const vo2De = { cooper: (d) => (d.m ? (d.m - 504.9) / 44.73 : null), test_2400: (d) => (d.min ? 483 / d.min + 3.5 : null) };

export const REF = {
  ergoespirometria: { video: yt('u1_nicz2pe0'), ref: [REF_VO2, 'VT1 suele estar al 65–80 % de la FC máx y VT2 al 85–92 %. Cuanto más cerca de la FC máx esté el VT2, mejor resistencia.'], nivel: (d, p) => nivelVO2(d.vo2max, p) },
  esfuerzo_sin_gases: { video: yt('pVdx0ay5ieg'), ref: ['VAM en cinta · Hombres: < 14 km/h bajo · 14–16 medio · 16–18 bueno · > 18 excelente. Mujeres: < 12 · 12–14 · 14–16 · > 16.', 'La FC máxima medida aquí es más fiable que la fórmula por edad.'], nivel: (d, p) => (d.vam ? sexo(p, [14, 16, 18], [12, 14, 16], d.vam) : null) },
  fcmax_campo: { ref: ['Comparar con la estimada (208 − 0,7 × edad). Diferencias de ±10 ppm son normales.', 'Úsala en el perfil para que las zonas de cardio sean exactas.'] },
  fc_reposo: { ref: ['< 50 ppm excelente (deportistas de resistencia) · 50–60 bueno · 60–70 medio · > 70 mejorable.', 'Si sube más de 5–7 ppm sobre tu media varios días, puede ser fatiga o enfermedad.'] },
  cooper: { video: yt('OKlLeImluA4'), ref: ['20–29 años · Hombres: < 2.200 m bajo · 2.200–2.400 medio · 2.400–2.800 bueno · > 2.800 excelente.', 'Mujeres: < 1.800 · 1.800–2.200 · 2.200–2.700 · > 2.700.', REF_VO2], nivel: (d, p) => sexo(p, [2200, 2400, 2800], [1800, 2200, 2700], d.m) },
  course_navette: { video: yt('EudOtBA_sPw'), ref: ['Adultos · Hombres: < 6 bajo · 6–9 medio · 9–12 bueno · > 12 excelente.', 'Mujeres: < 4 · 4–7 · 7–9 · > 9.'], nivel: (d, p) => sexo(p, [6, 9, 12], [4, 7, 9], d.palier) },
  test_2400: { ref: ['Hombres: > 12 min bajo · 10–12 medio · 9–10 bueno · < 9 excelente.', 'Mujeres: > 14 · 12–14 · 10:30–12 · < 10:30.'], nivel: (d, p) => (d.min ? nivelVO2(vo2De.test_2400(d), p) : null) },
  rockport: { ref: ['Se usa para personas poco entrenadas o mayores. El resultado es el VO₂máx estimado.', REF_VO2] },
  test_6min: { ref: ['Adultos sanos: 550–650 m. Por debajo de 400 m indica baja capacidad funcional.'], nivel: (d) => escala(d.m, [400, 550, 650]) },
  yoyo_ir1: { video: yt('O0LKPFT9loE'), ref: ['Fútbol amateur (hombres): < 1.000 m bajo · 1.000–1.800 medio · 1.800–2.400 bueno · > 2.400 élite.', 'Mujeres: aproximadamente un 30–40 % menos.'], nivel: (d, p) => sexo(p, [1000, 1800, 2400], [600, 1100, 1600], d.m) },
  ift_3015: { video: yt('_E7zvcae1p0'), ref: ['Hombres: < 17 km/h bajo · 17–19 medio · 19–21 bueno · > 21 élite.', 'Mujeres: < 15 · 15–17 · 17–19 · > 19.', 'Para intervalos: series de 15 s al 90–95 % de la VIFT.'], nivel: (d, p) => sexo(p, [17, 19, 21], [15, 17, 19], d.vift) },
  rm_directo: { ref: ['Fuerza relativa orientativa (hombres, nivel bueno): sentadilla 1,5 × peso corporal · press banca 1,0 × · peso muerto 2,0 ×.', 'Mujeres: sentadilla 1,0 × · press banca 0,6 × · peso muerto 1,3 ×.'] },
  rm_estimado: { ref: ['Más fiable con 3–6 repeticiones. Por encima de 10 el error aumenta.', 'Fuerza relativa buena (hombres): sentadilla 1,5 × peso · banca 1,0 × · peso muerto 2,0 ×. Mujeres: 1,0 × · 0,6 × · 1,3 ×.'] },
  dinamometria: { video: yt('uUKpbHZ_OtI'), ref: ['20–39 años · Hombres: < 40 kg bajo · 40–50 medio · > 50 bueno. Mujeres: < 25 · 25–32 · > 32.', 'Diferencia entre manos normal: hasta un 10 % a favor de la dominante.'], nivel: (d, p) => sexo(p, [40, 50, 58], [25, 32, 38], Math.max(d.izq || 0, d.der || 0) || null) },
  imtp: { ref: ['Fuerza relativa: > 35 N/kg es bueno en deportistas; > 40 N/kg alto.'] },
  wingate: { ref: ['Potencia media relativa · Hombres: < 7,6 W/kg bajo · 7,6–8,9 medio · 8,9–9,8 bueno · > 9,8 excelente. Mujeres: < 6,5 · 6,5–7,5 · 7,5–8,2 · > 8,2.', 'Potencia pico · Hombres: < 11,0 W/kg bajo · 11,0–12,3 medio · 12,4–13,7 bueno · > 13,7 excelente. Mujeres: < 8,6 · 8,6–10,1 · 10,1–11,1 · > 11,1.', 'Baremo de deportistas universitarios de la NCAA (Zupan et al., 2009, J Strength Cond Res): es exigente para población general.'],
    nivel: (d, p) => (d.media && d.peso ? sexo(p, [7.58, 8.91, 9.8], [6.45, 7.51, 8.22], d.media / d.peso) : null) },
  cmj: { video: yt('mteMYAVuF-s'), ref: ['Adultos activos · Hombres: < 30 cm bajo · 30–40 medio · 40–50 bueno · > 50 excelente.', 'Mujeres: < 22 · 22–30 · 30–38 · > 38.', 'Una caída > 5–10 % respecto a tu media indica fatiga.'], nivel: (d, p) => sexo(p, [30, 40, 50], [22, 30, 38], d.cm) },
  sj: { ref: ['Suele ser un 5–10 % menor que el CMJ. Si la diferencia es muy pequeña, conviene trabajar el ciclo de estiramiento-acortamiento (pliometría).'] },
  salto_horizontal: { ref: ['Hombres: < 190 cm bajo · 190–230 medio · 230–260 bueno · > 260 excelente.', 'Mujeres: < 150 · 150–185 · 185–210 · > 210.'], nivel: (d, p) => sexo(p, [190, 230, 260], [150, 185, 210], d.cm) },
  lanzamiento_balon: { ref: ['Compáralo contigo mismo en el tiempo. Adultos activos: hombres 4,5–6 m, mujeres 3–4,5 m con 3/2 kg.'] },
  rsi: { ref: ['RSI < 1,5 bajo · 1,5–2,0 medio · 2,0–2,5 bueno · > 2,5 excelente.'], nivel: (d) => (d.cm && d.ms ? escala(d.cm / 100 / (d.ms / 1000), [1.5, 2, 2.5]) : null) },
  sprint_10: { ref: ['Hombres: > 2,00 s bajo · 1,80–2,00 medio · 1,70–1,80 bueno · < 1,70 excelente.', 'Mujeres: > 2,20 · 2,00–2,20 · 1,90–2,00 · < 1,90.'], nivel: (d, p) => sexo(p, [1.7, 1.8, 2.0], [1.9, 2.0, 2.2], d.s, 'menos') },
  sprint_30: { ref: ['Hombres: > 4,8 s bajo · 4,3–4,8 medio · 4,0–4,3 bueno · < 4,0 excelente.', 'Mujeres: > 5,5 · 4,9–5,5 · 4,6–4,9 · < 4,6.'], nivel: (d, p) => sexo(p, [4.0, 4.3, 4.8], [4.6, 4.9, 5.5], d.s, 'menos') },
  t_test: { video: yt('_dqa4rkjzpg'), ref: ['Hombres: > 11,5 s bajo · 10,0–11,5 medio · 9,5–10,0 bueno · < 9,5 excelente.', 'Mujeres: > 12,5 · 11,0–12,5 · 10,5–11,0 · < 10,5.'], nivel: (d, p) => sexo(p, [9.5, 10, 11.5], [10.5, 11, 12.5], d.s, 'menos') },
  test_505: { ref: ['Adultos activos: 2,2–2,6 s. Una diferencia entre piernas > 10 % es una asimetría a trabajar.'] },
  flexiones_max: { ref: ['20–29 años · Hombres: < 22 bajo · 22–28 medio · 29–35 bueno · > 35 excelente.', 'Mujeres: < 15 · 15–20 · 21–29 · > 29.'], nivel: (d, p) => sexo(p, [22, 29, 36], [15, 21, 30], d.reps) },
  dominadas_max: { ref: ['Hombres: < 5 bajo · 5–10 medio · 11–15 bueno · > 15 excelente.', 'Mujeres: 0 bajo · 1–4 medio · 5–9 bueno · > 9 excelente.'], nivel: (d, p) => sexo(p, [5, 11, 16], [1, 5, 10], d.reps) },
  sentadillas_1min: { ref: ['20–29 años · Hombres: < 35 bajo · 35–44 medio · 45–49 bueno · ≥ 50 excelente.', 'Mujeres: < 29 · 29–38 · 39–43 · ≥ 44.'], nivel: (d, p) => sexo(p, [35, 45, 50], [29, 39, 44], d.reps) },
  biering: { video: yt('G93cNF8gl4o'), ref: ['< 2 min bajo (más riesgo de dolor lumbar) · 2–3 min medio · > 3 min bueno.'], nivel: (d) => escala(d.s, [120, 180, 240]) },
  mcgill: { video: yt('5t2M6ghQzOg'), ref: ['Lo importante son las proporciones: flexores/extensores < 1,0 y plancha derecha/izquierda entre 0,95 y 1,05.', 'Tiempos medios en jóvenes sanos: flexores ~2 min, extensores ~2:40, planchas laterales ~1:30.'] },
  plancha: { ref: ['< 60 s bajo · 60–120 s medio · 2–3 min bueno · > 3 min excelente. Más allá de 2 min aporta poco: mejor progresar la dificultad.'], nivel: (d) => escala(d.s, [60, 120, 180]) },
  sit_reach: { video: yt('7oAP7zq7Hlc'), ref: ['Con el 0 en la planta de los pies · Hombres: < 0 cm bajo · 0–10 medio · 10–17 bueno · > 17 excelente.', 'Mujeres: < 5 · 5–15 · 15–21 · > 21.'], nivel: (d, p) => sexo(p, [0, 10, 17], [5, 15, 21], d.cm) },
  lunge_test: { video: yt('u3NbKOXl75k'), ref: ['< 9 cm limitado · 9–12 cm normal · > 12 cm bueno.', 'Una diferencia > 1,5–2 cm entre lados es relevante (esguinces, tendinopatías).'], nivel: (d) => (d.izq || d.der ? escala(Math.min(d.izq || 999, d.der || 999), [9, 12, 14]) : null) },
  thomas: { ref: ['0 = normal: el muslo se queda apoyado y la rodilla doblada a 90°.', '1 = acortado: sube el muslo (psoas) o se estira la rodilla (recto femoral).'] },
  aslr: { ref: ['> 80° bueno · 70–80° medio · < 70° limitado. Diferencia entre lados > 10° es relevante.'], nivel: (d) => (d.izq || d.der ? escala(Math.min(d.izq || 999, d.der || 999), [70, 80, 90]) : null) },
  hombro_re: { ref: ['Déficit de rotación interna (GIRD) > 20° respecto al otro lado o diferencia de arco total > 5° se asocia a más riesgo en lanzadores.'] },
  fms: { ref: ['≤ 14 puntos o cualquier 0 (dolor) o 1: revisar. Cualquier asimetría entre lados es prioritaria.'], nivel: (d) => escala(d.total, [12, 15, 18]) },
  y_balance: { video: yt('KJM_sXb_4CU'), ref: ['Compuesto: < 90 % bajo · 90–100 % medio · > 100 % bueno.', 'Diferencia en el alcance anterior > 4 cm se asocia a más riesgo de lesión.'], nivel: (d) => (d.izq || d.der ? escala(Math.min(d.izq || 999, d.der || 999), [90, 100, 110]) : null) },
  monopodal: { ref: ['Ojos cerrados (20–39 años): < 10 s bajo · 10–25 s medio · > 25 s bueno.'], nivel: (d) => (d.izq || d.der ? escala(Math.min(d.izq || 999, d.der || 999), [10, 25, 45]) : null) },
  pliegues: { ref: ['Suma de 6 pliegues orientativa · Hombres activos: 40–60 mm · Mujeres activas: 60–90 mm.', 'Lo más útil es comparar la misma persona en el tiempo, medido por el mismo evaluador.'] },
  perimetros: { ref: ['Cintura · Hombres: > 94 cm riesgo aumentado · > 102 alto. Mujeres: > 80 aumentado · > 88 alto.', 'Índice cintura/cadera: riesgo si > 0,90 (hombres) o > 0,85 (mujeres).'], nivel: (d, p) => (d.cintura ? sexoCintura(d.cintura, p) : null) },
  hop_simple: { video: yt('Ct0BYwN11-I'), ref: ['LSI ≥ 90 % para volver al deporte · 80–90 % seguir trabajando · < 80 % no apto.'], nivel: lsiNivel },
  hop_triple: { video: yt('mka4cDTwfJs'), ref: ['LSI ≥ 90 % para volver al deporte.'], nivel: lsiNivel },
  heel_raise: { video: yt('fSXnnvgKST4'), ref: ['≥ 25 repeticiones es normal. Menos, o una diferencia > 10 % entre lados, indica déficit de gemelo y sóleo.'], nivel: (d) => (d.izq || d.der ? escala(Math.min(d.izq || 999, d.der || 999), [15, 25, 35]) : null) },
  fuerza_cuadriceps: { ref: ['LSI ≥ 90 % para volver al deporte (LCA: muchos usan ≥ 90–95 %).'], nivel: lsiNivel },
  fuerza_isquios: { ref: ['LSI ≥ 90 %. Ratio isquios/cuádriceps > 0,6 deseable.'], nivel: lsiNivel },
  askling_h: { video: yt('BRmkpzhCtxk'), ref: ['0 de inseguridad = listo para esprintar. Cualquier inseguridad indica que el isquio aún no está preparado.'], nivel: (d) => (d.izq != null || d.der != null ? (Math.max(d.izq || 0, d.der || 0) === 0 ? { txt: 'Listo', color: '#22C55E' } : { txt: 'Aún no', color: '#EF4444' }) : null) },
  aductores_squeeze: { ref: ['Lo clave es el dolor: con dolor > 2/10 no está listo. Compara la fuerza con mediciones anteriores (sube ~10 % al mejorar).'] },
  ckcuest: { ref: ['Hombres ≥ 21 toques, mujeres ≥ 23 (con rodillas apoyadas) se considera normal.'], nivel: (d, p) => sexo(p, [18, 21, 25], [18, 23, 27], d.toques) },
};

function sexoCintura(c, p) {
  const [a, b] = p?.sexo === 'mujer' ? [80, 88] : [94, 102];
  if (!p?.sexo) return SIN_SEXO;
  if (c > b) return { txt: 'Riesgo alto', color: '#EF4444' };
  if (c > a) return { txt: 'Riesgo aumentado', color: '#F59E0B' };
  return { txt: 'Saludable', color: '#22C55E' };
}

// FC en reposo: más baja es mejor
REF.fc_reposo.nivel = (d) => (d.fcreposo ? (d.fcreposo < 50 ? { txt: 'Excelente', color: COLORES[3] } : d.fcreposo < 60 ? { txt: 'Bueno', color: COLORES[2] } : d.fcreposo <= 70 ? { txt: 'Medio', color: COLORES[1] } : { txt: 'Mejorable', color: COLORES[0] }) : null);
export const nivelDe = (testId, datos, perfil) => { try { return REF[testId]?.nivel?.(datos || {}, perfil) || null; } catch { return null; } };
export const videoTest = (t) => REF[t.id]?.video || null;
export const buscarVideo = (t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${t.nombre} test protocolo`)}`;
