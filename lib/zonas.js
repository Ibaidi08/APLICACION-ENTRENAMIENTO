// Zonas de frecuencia cardiaca.
// FC máxima: la medida si la hay; si no, estimada con Tanaka (208 − 0,7 × edad).
// Con FC en reposo se usa Karvonen (% de la FC de reserva); sin ella, % de la FC máxima.

export const ZONAS_FC = [
  { z: 1, nombre: 'Recuperación', desde: 0.5, hasta: 0.6, color: '#93C5FD', rpe: '1–2', habla: 'Hablas sin esfuerzo',
    para: 'Calentar, enfriar y días de descarga. Ayuda a recuperar sin sumar fatiga.' },
  { z: 2, nombre: 'Base aeróbica', desde: 0.6, hasta: 0.7, color: '#2DD4BF', rpe: '3–4', habla: 'Puedes mantener una conversación',
    para: 'La base de todo: mejora el corazón, las mitocondrias y el uso de grasa. Aquí va la mayor parte del volumen.' },
  { z: 3, nombre: 'Tempo', desde: 0.7, hasta: 0.8, color: '#FBBF24', rpe: '5–6', habla: 'Frases cortas',
    para: 'Ritmo sostenido "cómodamente duro". Útil en dosis pequeñas; si abusas, cansa sin dar tanto.' },
  { z: 4, nombre: 'Umbral', desde: 0.8, hasta: 0.9, color: '#FB923C', rpe: '7–8', habla: 'Solo palabras sueltas',
    para: 'Sube el umbral de lactato: aguantas ritmos más rápidos durante más tiempo. Series de 3 a 10 min.' },
  { z: 5, nombre: 'VO₂ máx', desde: 0.9, hasta: 1.0, color: '#F87171', rpe: '9–10', habla: 'No puedes hablar',
    para: 'Máximo consumo de oxígeno y potencia. Series cortas (30 s a 4 min) con buena recuperación.' },
];

export const edadDe = (fecha) => {
  if (!fecha) return null;
  const n = new Date(fecha + 'T12:00'); const h = new Date();
  let e = h.getFullYear() - n.getFullYear();
  if (h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) e--;
  return e;
};

export function datosPulso(perfil) {
  const edad = edadDe(perfil?.fecha_nacimiento);
  const estimada = edad ? Math.round(208 - 0.7 * edad) : null;
  const max = Number(perfil?.fc_max) || estimada;
  const reposo = Number(perfil?.fc_reposo) || null;
  const vt1 = Number(perfil?.fc_vt1) || null;
  const vt2 = Number(perfil?.fc_vt2) || null;
  const metodo = vt1 && vt2 && max && vt2 > vt1 && max > vt2 ? 'umbrales' : reposo ? 'karvonen' : 'maxima';
  return { edad, estimada, max, reposo, vt1, vt2, metodo, medida: !!Number(perfil?.fc_max) };
}

export const NOMBRE_METODO = { umbrales: 'Umbrales', karvonen: 'Karvonen', maxima: '% FC máx' };

// Devuelve las 5 zonas con sus pulsaciones para ese perfil (o null si falta la FC máxima).
// Con umbrales de una prueba de esfuerzo: Z2 acaba en VT1, Z4 acaba en VT2.
export function zonasDe(perfil) {
  const { max, reposo, vt1, vt2, metodo } = datosPulso(perfil);
  if (!max) return null;
  if (metodo === 'umbrales') {
    const base = reposo ? Math.round(reposo + 0.5 * (max - reposo)) : Math.round(0.6 * vt1);
    const c = [base, Math.round(0.9 * vt1), vt1 + 1, Math.round((vt1 + vt2) / 2), vt2 + 1, max + 1];
    return ZONAS_FC.map((x, i) => ({ ...x, min: c[i], max: c[i + 1] - 1 }));
  }
  const fc = (p) => Math.round(metodo === 'karvonen' ? reposo + p * (max - reposo) : p * max);
  return ZONAS_FC.map((x) => ({ ...x, min: fc(x.desde), max: x.z === 5 ? max : fc(x.hasta) - 1 }));
}

// Bloques de una sesión de cardio: { rep, min, zona, rec_min, rec_zona, nota }
export const minutosBloque = (b) => (Number(b.rep) || 1) * (Number(b.min) || 0) + Math.max(0, (Number(b.rep) || 1) - 1) * (Number(b.rec_min) || 0);
export const duracionBloques = (bloques = []) => bloques.reduce((a, b) => a + minutosBloque(b), 0);

// Minutos planificados en cada zona [z1..z5]
export function minutosPorZona(bloques = []) {
  const m = [0, 0, 0, 0, 0];
  bloques.forEach((b) => {
    const r = Number(b.rep) || 1;
    if (b.zona) m[b.zona - 1] += r * (Number(b.min) || 0);
    if (b.rec_zona && r > 1) m[b.rec_zona - 1] += (r - 1) * (Number(b.rec_min) || 0);
  });
  return m.map((x) => Math.round(x * 10) / 10);
}

export const textoBloque = (b) => {
  const r = Number(b.rep) || 1;
  const base = `${r > 1 ? `${r} × ` : ''}${b.min}' en Z${b.zona}`;
  const rec = r > 1 && Number(b.rec_min) ? ` · recupera ${b.rec_min}' en Z${b.rec_zona || 1}` : '';
  return base + rec + (b.nota ? ` · ${b.nota}` : '');
};

export const resumenBloques = (bloques = []) => bloques.map(textoBloque).join(' → ');

export const DEPORTES = ['Correr', 'Bici', 'Remo', 'Elíptica', 'Nadar', 'Caminar', 'Otro'];

const B = (rep, min, zona, rec_min = 0, rec_zona = 1, nota = '') => ({ rep, min, zona, rec_min, rec_zona, nota });
export const PLANTILLAS = [
  { nombre: 'Rodaje Z2', titulo: 'Rodaje suave en Z2', bloques: [B(1, 10, 1, 0, 1, 'Calentamiento'), B(1, 30, 2), B(1, 5, 1, 0, 1, 'Vuelta a la calma')] },
  { nombre: 'Tirada larga', titulo: 'Tirada larga', bloques: [B(1, 10, 1, 0, 1, 'Calentamiento'), B(1, 60, 2), B(1, 5, 1)] },
  { nombre: 'Regenerativo', titulo: 'Cardio regenerativo', bloques: [B(1, 30, 1)] },
  { nombre: 'Tempo 20′', titulo: 'Tempo', bloques: [B(1, 12, 1, 0, 1, 'Calentamiento'), B(1, 20, 3), B(1, 8, 1)] },
  { nombre: 'Umbral 3×8′', titulo: 'Series de umbral', bloques: [B(1, 12, 1, 0, 1, 'Calentamiento'), B(3, 8, 4, 2, 1), B(1, 8, 1)] },
  { nombre: 'Noruego 4×4′', titulo: 'Intervalos 4×4', bloques: [B(1, 10, 1, 0, 1, 'Calentamiento'), B(4, 4, 5, 3, 2), B(1, 8, 1)] },
  { nombre: 'Series 8×1′', titulo: 'Series cortas', bloques: [B(1, 12, 1, 0, 1, 'Calentamiento'), B(8, 1, 5, 2, 1), B(1, 8, 1)] },
];

export const ritmo = (min, km) => {
  if (!min || !km) return null;
  const s = Math.round((min * 60) / km);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} /km`;
};
// Minutos por zona de una sesión: lo registrado si lo hay, si no lo planificado.
export const zonasSesion = (s) => (s.min_zonas?.some((x) => Number(x) > 0) ? s.min_zonas.map(Number) : minutosPorZona(s.bloques || []));

