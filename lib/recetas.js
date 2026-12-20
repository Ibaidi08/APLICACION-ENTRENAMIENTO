// Edición de recetas del recetario: recálculo de macros, valoración frente al objetivo y sugerencias.
import { ALIMENTOS } from '@/lib/alimentos';
import { emparejar } from '@/lib/dieta';

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const r5 = (x) => Math.max(5, Math.round(x / 5) * 5);
const r1 = (x) => Math.round(x * 10) / 10;

// Valores por 100 g de un ingrediente: primero la tabla del nutricionista, luego la de la app.
export function valor100(nombre, plan) {
  const n = norm(nombre);
  const a = (plan?.alimentos || []).find((x) => norm(x.nombre) === n) || ALIMENTOS.find((x) => norm(x.nombre) === n);
  if (a) return { kcal: a.kcal, p: a.p, g: a.g, c: a.c, nombre: a.nombre };
  const t = n.replace(/\(.*?\)/g, '').trim();
  const b = (plan?.alimentos || []).find((x) => { const m = norm(x.nombre).replace(/\(.*?\)/g, '').trim(); return m && (m === t || m.startsWith(t + ' ') || t.startsWith(m + ' ')); });
  if (b) return { kcal: b.kcal, p: b.p, g: b.g, c: b.c, nombre: b.nombre };
  const e = emparejar(nombre);
  return e ? { kcal: e.kcal, p: e.p, g: e.g, c: e.c, nombre: e.nombre } : null;
}

export const nombresAlimentos = (plan) => [...new Set([...(plan?.alimentos || []).map((a) => a.nombre), ...ALIMENTOS.map((a) => a.nombre)])];

const pesable = (i) => /^(g|ml)$/i.test(i.unidad || 'g');
export function aporte(i, plan) {
  if (!pesable(i)) return null;
  const v = valor100(i.nombre, plan); const q = Number(i.cantidad) || 0;
  return v ? { kcal: (v.kcal * q) / 100, prot: (v.p * q) / 100, grasa: (v.g * q) / 100, carb: (v.c * q) / 100 } : null;
}
const suma = (ings, plan) => ings.reduce((t, i) => { const a = aporte(i, plan); if (a) for (const k in t) t[k] += a[k]; return t; }, { kcal: 0, prot: 0, grasa: 0, carb: 0 });

// Macros nuevos = macros del PDF + lo que cambia en los ingredientes que se pueden calcular.
export function macrosEditados(original, ings, plan) {
  const antes = suma(original.ingredientes || [], plan), ahora = suma(ings, plan);
  const m = {};
  for (const k of ['kcal', 'prot', 'grasa', 'carb']) m[k] = Math.max(0, r1((original.macros?.[k] || 0) + ahora[k] - antes[k]));
  m.kcal = Math.round(m.kcal);
  return m;
}

export function objetivoTipo(plan, persona, tipo) {
  const o = plan.objetivosComida?.[persona]; if (!o) return null;
  const t = norm(tipo);
  return Object.entries(o).find(([k]) => norm(k) === t)?.[1] || Object.entries(o).find(([k]) => norm(k).split(/\W+/).some((w) => w.length > 3 && t.includes(w)))?.[1] || null;
}

// Misma regla que usa el recetario (coincide con 120 de sus 128 notas):
// kcal a ±5 %, proteína a ±5 g y grasa como mucho 5 g por encima.
export const TOL = { kcal: 0.05, prot: 5, grasa: 5, carb: 10 };
export function valorar(m, o) {
  if (!m || !o) return null;
  if (Math.abs(m.kcal - o.kcal) / o.kcal > TOL.kcal) return 'Se desvía';
  return Math.abs(m.prot - o.prot) <= TOL.prot && m.grasa <= o.grasa + TOL.grasa ? 'Cumple' : 'Cumple en kcal';
}

// Diferencias frente al objetivo, con si están dentro de lo razonable.
export function diferencias(m, o) {
  if (!m || !o) return [];
  return [
    { k: 'kcal', nombre: 'Calorías', u: 'kcal', d: m.kcal - o.kcal, ok: Math.abs(m.kcal - o.kcal) / o.kcal <= TOL.kcal },
    { k: 'prot', nombre: 'Proteína', u: 'g', d: m.prot - o.prot, ok: Math.abs(m.prot - o.prot) <= TOL.prot },
    { k: 'grasa', nombre: 'Grasa', u: 'g', d: m.grasa - o.grasa, ok: m.grasa - o.grasa <= TOL.grasa },
    { k: 'carb', nombre: 'Hidratos', u: 'g', d: m.carb - o.carb, ok: Math.abs(m.carb - o.carb) <= TOL.carb },
  ];
}

const fmt = (x) => String(Math.round(Math.abs(x) * 10) / 10).replace('.', ',');
const PROTE = ['Pechuga de pollo, filetes (Mercadona)', 'Pechuga de pavo fresca, filetes', 'Queso fresco batido 0 % (Hacendado)', 'Atún al natural, escurrido', 'Pechuga de pollo (cocinada)', 'Clara de huevo'];

// Qué le falta o le sobra, en una frase por nutriente.
export function faltas(m, o) {
  return diferencias(m, o).filter((x) => !x.ok).map((x) => `${x.d > 0 ? 'Le sobran' : 'Le faltan'} ${x.k === 'kcal' ? `${Math.round(Math.abs(x.d))} kcal` : `${fmt(x.d)} g de ${x.nombre.toLowerCase()}`}`);
}

// Error frente al objetivo (más peso a lo que decide la nota).
function error(m, o) {
  const ek = (m.kcal - o.kcal) / (o.kcal * TOL.kcal);
  const ep = (m.prot - o.prot) / TOL.prot;
  const eg = m.grasa > o.grasa ? (m.grasa - o.grasa) / TOL.grasa : (o.grasa - m.grasa) / (TOL.grasa * 3);
  const ec = (m.carb - o.carb) / (TOL.carb * 1.5);
  return ek * ek * 1.2 + ep * ep + eg * eg + ec * ec * 0.6;
}

// Busca una versión de la receta que cumpla tocando poco los gramos (y, si hace falta, añadiendo una proteína magra).
function optimizar(original, base, plan, o, idxFijos = []) {
  let ings = base.map((x) => ({ ...x }));
  const vars = ings.map((x, i) => i).filter((i) => { const v = pesable(ings[i]) && valor100(ings[i].nombre, plan); return v && (v.kcal >= 60 || idxFijos.includes(i)); });
  const ini = ings.map((x) => Number(x.cantidad) || 0);
  const coste = (arr) => {
    const m = macrosEditados(original, arr, plan);
    let reg = 0;
    vars.forEach((i) => { const q0 = ini[i] || 50; reg += ((Number(arr[i].cantidad) - ini[i]) / q0) ** 2; });
    return error(m, o) + reg * 0.8;
  };
  let mejor = coste(ings);
  for (let it = 0; it < 300; it++) {
    let paso = null;
    for (const i of vars) {
      const q = Number(ings[i].cantidad); const v = valor100(ings[i].nombre, plan);
      const st = v.g > 50 ? 1 : q >= 100 ? 10 : 5;
      for (const d of [st, -st]) {
        const nq = q + d; const max = Math.max(ini[i] * 2, idxFijos.includes(i) ? 300 : 20);
        if (nq < 0 || nq > max) continue;
        const prueba = ings.map((x, j) => (j === i ? { ...x, cantidad: nq } : x));
        const c = coste(prueba);
        if (c < mejor - 1e-6 && (!paso || c < paso.c)) paso = { c, prueba };
      }
    }
    if (!paso) break;
    mejor = paso.c; ings = paso.prueba;
  }
  return ings;
}

function describir(orig, nuevo) {
  const cambios = [];
  nuevo.forEach((x, i) => {
    const a = orig[i];
    if (!a) { if (Number(x.cantidad) > 0) cambios.push(`añade ${x.cantidad} g de ${x.nombre.toLowerCase()}`); return; }
    const q0 = Number(a.cantidad), q1 = Number(x.cantidad);
    if (q1 === q0) return;
    cambios.push(q1 === 0 ? `quita ${a.nombre.toLowerCase()}` : `${a.nombre.toLowerCase()}: de ${q0} a ${q1} ${a.unidad || 'g'}`);
  });
  return cambios;
}

// Propuestas para que la receta cumpla: primero solo con sus ingredientes, luego añadiendo una proteína magra.
export function sugerencias(original, ings, plan, o) {
  if (!o) return [];
  const m0 = macrosEditados(original, ings, plan);
  if (valorar(m0, o) === 'Cumple') return [];
  const out = [];
  const a = optimizar(original, ings, plan, o);
  const ma = macrosEditados(original, a, plan);
  const ca = describir(ings, a);
  if (ca.length) out.push({ texto: `Ajustando cantidades: ${ca.join(', ')}.`, ings: a, m: ma, valoracion: valorar(ma, o) });
  if (valorar(ma, o) !== 'Cumple' && ma.prot < o.prot - TOL.prot) {
    let mejor = null;
    const propios = PROTE.filter((n) => (plan?.alimentos || []).some((a) => norm(a.nombre) === norm(n)));
    for (const [ix, n] of (propios.length ? propios : PROTE).entries()) {
      const v = valor100(n, plan); if (!v || ings.some((x) => norm(x.nombre) === norm(v.nombre))) continue;
      const base = [...ings, { nombre: v.nombre, cantidad: 0, unidad: 'g', como: 'añadido' }];
      const b = optimizar(original, base, plan, o, [base.length - 1]);
      const mb = macrosEditados(original, b, plan);
      const e = error(mb, o) + (valorar(mb, o) === 'Cumple' ? 0 : 5) + ix * 0.6;
      if (Number(b[b.length - 1].cantidad) > 0 && (!mejor || e < mejor.e)) mejor = { e, b, mb };
    }
    if (mejor) out.push({ texto: `Añadiendo proteína: ${describir(ings, mejor.b).join(', ')}.`, ings: mejor.b.filter((x) => Number(x.cantidad) > 0 || x.como !== 'añadido'), m: mejor.mb, valoracion: valorar(mejor.mb, o) });
  }
  return out;
}
