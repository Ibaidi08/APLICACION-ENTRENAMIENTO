// Cálculo de energía y macronutrientes. Orientativo: no sustituye a un dietista-nutricionista.
import { edadDe } from '@/lib/zonas';

export const ACTIVIDAD = [
  { id: 'sedentario', nombre: 'Sedentaria', factor: 1.3, txt: 'Trabajo sentado y menos de 5.000 pasos al día' },
  { id: 'ligera', nombre: 'Ligera', factor: 1.45, txt: 'Trabajo sentado pero caminas a diario (5.000–8.000 pasos)' },
  { id: 'moderada', nombre: 'Moderada', factor: 1.6, txt: 'Trabajo de pie o más de 10.000 pasos al día' },
  { id: 'alta', nombre: 'Alta', factor: 1.75, txt: 'Trabajo físico (obra, almacén, hostelería…)' },
];

export const OBJETIVO_NUT = [
  { id: 'perder', nombre: 'Perder grasa', ajuste: -0.15, prot: 2.0, txt: 'Déficit del 15 %: unos 0,5 kg a la semana' },
  { id: 'recomp', nombre: 'Recomposición', ajuste: -0.05, prot: 2.0, txt: 'Déficit pequeño para perder grasa manteniendo músculo' },
  { id: 'mantener', nombre: 'Mantener', ajuste: 0, prot: 1.6, txt: 'Calorías de mantenimiento' },
  { id: 'ganar', nombre: 'Ganar músculo', ajuste: 0.1, prot: 1.8, txt: 'Superávit del 10 %: subida lenta para limitar la grasa' },
];

export const MOMENTOS = ['Desayuno', 'Media mañana', 'Comida', 'Merienda', 'Cena', 'Otro'];

export const COLOR_MACRO = { prot: '#2DD4BF', carb: '#FBBF24', grasa: '#F87171' };
export const NOMBRE_MACRO = { prot: 'Proteína', carb: 'Hidratos', grasa: 'Grasa' };

export function objetivoPorDefecto(perfil) {
  const o = (perfil?.objetivos || []).join(' ') + ' ' + (perfil?.objetivo || '');
  if (/grasa/i.test(o)) return 'perder';
  if (/hipertrofia/i.test(o)) return 'ganar';
  return 'mantener';
}

// Ajustes guardados en profiles.nutricion, con valores por defecto.
export function ajustesDe(perfil) {
  const n = perfil?.nutricion || {};
  const objetivo = n.objetivo || objetivoPorDefecto(perfil);
  return {
    actividad: n.actividad || 'ligera',
    objetivo,
    proteina: Number(n.proteina) || OBJETIVO_NUT.find((o) => o.id === objetivo).prot,
    kcal_manual: Number(n.kcal_manual) || null,
    prot_manual: Number(n.prot_manual) || null,
    notas: n.notas || '',
    usar_dieta: n.usar_dieta !== false,
    pautado: !!(n.kcal_manual || n.prot_manual || n.notas),
  };
}

// Gasto del entreno: MET × peso × horas. El MET depende del tipo y del esfuerzo (RPE).
export function kcalEntreno(s, peso) {
  if (!peso) return 0;
  const min = Number(s.duracion_min) || (s.tipo === 'cardio' ? 45 : s.tipo === 'movilidad' ? 30 : 60);
  const rpe = Number(s.rpe) || 6;
  const met = s.tipo === 'cardio' ? 2 + rpe * 0.9 : s.tipo === 'movilidad' ? 2.5 : 3 + rpe * 0.3;
  // Se resta el MET de reposo (1) porque ya está en el gasto basal.
  return Math.round((met - 1) * peso * (min / 60));
}

// Metabolismo basal: Katch-McArdle si hay % de grasa, si no Mifflin-St Jeor.
export function basal(perfil, grasa) {
  const peso = Number(perfil?.peso_kg), talla = Number(perfil?.altura_cm), edad = edadDe(perfil?.fecha_nacimiento);
  if (!peso) return null;
  if (grasa) return { kcal: Math.round(370 + 21.6 * peso * (1 - grasa / 100)), metodo: 'Katch-McArdle (con tu % de grasa)' };
  if (!talla || !edad) return null;
  const s = perfil.sexo === 'hombre' ? 5 : perfil.sexo === 'mujer' ? -161 : -78;
  return { kcal: Math.round(10 * peso + 6.25 * talla - 5 * edad + s), metodo: 'Mifflin-St Jeor' + (perfil.sexo ? '' : ' (sin sexo indicado: valor medio)') };
}

// Objetivo del día. sesiones = sesiones de ese día (hechas o planificadas).
export function objetivoDia(perfil, sesiones = [], grasa = null) {
  const a = ajustesDe(perfil);
  const peso = Number(perfil?.peso_kg);
  const b = basal(perfil, grasa);
  if (!b) return null;
  const act = ACTIVIDAD.find((x) => x.id === a.actividad) || ACTIVIDAD[1];
  const obj = OBJETIVO_NUT.find((x) => x.id === a.objetivo) || OBJETIVO_NUT[2];
  const diario = Math.round(b.kcal * act.factor);
  const entreno = sesiones.reduce((t, s) => t + kcalEntreno(s, peso), 0);
  const mantenimiento = diario + entreno;
  let kcal = Math.round(mantenimiento * (1 + obj.ajuste) / 10) * 10;
  if (a.kcal_manual) kcal = a.kcal_manual + (entreno ? Math.round(entreno * 0.5 / 10) * 10 : 0);
  const protG = Math.round(a.prot_manual || a.proteina * peso);
  let grasaG = Math.round(Math.max(0.8 * peso, (kcal * 0.25) / 9));
  let carbG = Math.round((kcal - protG * 4 - grasaG * 9) / 4);
  if (carbG < 50) { carbG = 50; grasaG = Math.max(Math.round(0.6 * peso), Math.round((kcal - protG * 4 - carbG * 4) / 9)); }
  return {
    kcal, prot: protG, carb: carbG, grasa: grasaG,
    basal: b.kcal, metodoBasal: b.metodo, factor: act.factor, diario, entreno, mantenimiento,
    ajuste: obj.ajuste, objetivo: obj, actividad: act, manual: !!a.kcal_manual, ajustes: a,
  };
}

export const sumar = (comidas = []) => comidas.reduce((t, c) => ({
  kcal: t.kcal + (Number(c.kcal) || 0), prot: t.prot + (Number(c.prot) || 0),
  carb: t.carb + (Number(c.carb) || 0), grasa: t.grasa + (Number(c.grasa) || 0),
}), { kcal: 0, prot: 0, carb: 0, grasa: 0 });

export const deAlimento = (a, g) => {
  const f = (Number(g) || 0) / 100;
  return { kcal: Math.round(a.kcal * f), prot: +(a.p * f).toFixed(1), carb: +(a.c * f).toFixed(1), grasa: +(a.g * f).toFixed(1) };
};
