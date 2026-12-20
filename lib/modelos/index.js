// Todos los ejercicios de la biblioteca con su modelo animado, por nombre exacto.
import { PIERNAS } from './piernas.js';
import { EMPUJE } from './empuje.js';
import { TIRON } from './tiron.js';
import { CORE } from './core.js';
import { MOVILIDAD } from './movilidad.js';
import { CARDIO } from './cardio.js';

export const MODELOS = { ...PIERNAS, ...EMPUJE, ...TIRON, ...CORE, ...MOVILIDAD, ...CARDIO };

const normal = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const PORNORMAL = Object.fromEntries(Object.entries(MODELOS).map(([k, v]) => [normal(k), v]));

export function modeloDe(nombre) {
  return MODELOS[nombre] || PORNORMAL[normal(nombre)] || null;
}
