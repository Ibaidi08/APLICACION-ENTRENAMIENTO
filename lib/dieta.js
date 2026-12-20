// Lectura de una dieta en texto (sacado de un PDF o pegado) y paso al formato de la app.
import { ALIMENTOS } from '@/lib/alimentos';
import { deAlimento, sumar } from '@/lib/nutricion';

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

// Encabezados de comida (orden en el que se buscan: los más concretos primero)
const MOMENTOS_RE = [
  ['Media mañana', /^(media\s+manana|almuerzo|tentempie\s+de\s+manana|snack\s+de\s+manana)\b/],
  ['Pre-entreno', /^(pre[\s-]?entreno|antes\s+de\s+entrenar)\b/],
  ['Post-entreno', /^(post[\s-]?entreno|despues\s+de\s+entrenar)\b/],
  ['Desayuno', /^desayuno\b/],
  ['Comida', /^(comida|almuerzo\s+\(comida\)|mediodia)\b/],
  ['Merienda', /^merienda\b/],
  ['Recena', /^recena\b/],
  ['Cena', /^cena\b/],
  ['Snack', /^(snack|tentempie|picoteo)\b/],
];
export const ORDEN_MOMENTOS = ['Desayuno', 'Media mañana', 'Pre-entreno', 'Comida', 'Post-entreno', 'Merienda', 'Snack', 'Cena', 'Recena'];

const DIA_RE = /^(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/;
const OPCION_RE = /^(opcion|alternativa|opc\.?)\s*([a-z0-9]+)?\b|^o\s+bien\b|^\(?o\)?$/;
const NO_ALIMENTO = /^(kcal|calorias|total|macros|proteinas?|hidratos|grasas?|nota|notas|observaciones|recomendaciones|dieta|plan|semana|nombre|paciente|fecha|nutricionista|tel|email|www|pagina)\b/;

// Unidades contables: cuántos gramos tiene cada una por defecto
// [regex, gramos por unidad, ¿la palabra es el propio alimento?]
const UNIDADES = [
  [/^huevos?$/, 60, true], [/^claras?$/, 33, true], [/^(yogur|yogures|yogurt)$/, 125, true], [/^tortitas?$/, 10, true], [/^tostadas?$/, 30, true],
  [/^rebanadas?$/, 30], [/^lonchas?$/, 15], [/^(piezas?|unidad(es)?|ud|uds)$/, null], [/^(cucharadas?|cda)$/, 10], [/^(cucharaditas?|cdta)$/, 5],
  [/^pu[nñ]ados?$/, 25], [/^(vasos?|tazas?)$/, 250], [/^latas?$/, 56], [/^(scoops?|cacitos?)$/, 30], [/^onzas?$/, 10], [/^platos?$/, 250], [/^filetes?$/, 150],
];

// Busca el alimento de la lista que mejor encaja con el texto.
export function emparejar(texto) {
  const t = norm(texto).replace(/[^a-z0-9ñ ]/g, ' ');
  const palabras = t.split(/\s+/).filter((p) => p.length > 2 && !['con', 'del', 'los', 'las', 'una', 'uno', 'para', 'sin', 'cocido', 'cocida', 'crudo', 'cruda', 'peso', 'gusto'].includes(p));
  if (!palabras.length) return null;
  let mejor = null, puntos = 0;
  for (const a of ALIMENTOS) {
    const n = norm(a.nombre).replace(/[^a-z0-9ñ ]/g, ' ');
    const claves = n.split(/[\s/]+/).filter((p) => p.length > 2);
    let p = 0;
    for (const w of palabras) {
      const raiz = w.replace(/(es|s)$/, '');
      if (claves.some((c) => c === w || c.replace(/(es|s)$/, '') === raiz)) p += 2;
      else if (claves.some((c) => c.startsWith(raiz) || raiz.startsWith(c))) p += 1;
    }
    // Premia que la primera palabra del alimento esté en el texto
    if (claves[0] && palabras.some((w) => w.replace(/(es|s)$/, '') === claves[0].replace(/(es|s)$/, ''))) p += 1;
    const crudo = /crud/.test(n);
    if (p > 0 && /crud/.test(t)) p += crudo ? 3 : 0; else if (crudo) p -= 1;
    if (p > puntos) { puntos = p; mejor = a; }
  }
  return puntos >= 2 ? mejor : null;
}

// Convierte una línea de texto en un alimento con cantidad.
export function leerAlimento(linea) {
  let s = linea.replace(/^[\s•\-–—*·●○▪►✓]+/, '').replace(/\s+/g, ' ').trim();
  if (!s) return null;
  let gramos = null, cantidad = null, unidadG = null;
  const g = s.match(/(\d+(?:[.,]\d+)?)\s*(?:-\s*\d+(?:[.,]\d+)?\s*)?(g|gr|grs|gramos|ml|cc)\b\.?/i);
  if (g) { gramos = Number(g[1].replace(',', '.')); s = (s.slice(0, g.index) + ' ' + s.slice(g.index + g[0].length)).trim(); }
  else {
    const u = s.match(/^(\d+(?:[.,]\d+)?|½|medio|media|un|una|dos|tres|cuatro)\s+([a-zñáéíóú.]+)/i);
    if (u) {
      const n = { '½': 0.5, medio: 0.5, media: 0.5, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4 }[norm(u[1])] ?? Number(u[1].replace(',', '.'));
      const un = UNIDADES.find(([re]) => re.test(norm(u[2]).replace(/\.$/, '')));
      cantidad = n;
      if (un && !un[2]) { unidadG = un[1]; s = s.slice(u[0].length).replace(/^\s*(de|del)\s+/i, '').trim() || u[2]; }
      else { if (un) unidadG = un[1]; s = s.slice(u[1].length).trim(); }
    }
  }
  if (gramos == null && cantidad == null) {
    const d = s.match(/(\d+)\s+(huevos?|claras?|rebanadas?|tostadas?|yogures?|piezas?|lonchas?)\b/i);
    if (d) { cantidad = Number(d[1]); unidadG = UNIDADES.find(([re]) => re.test(norm(d[2])))?.[1]; }
  }
  s = s.replace(/\s+/g, ' ').replace(/^(de|del)\s+/i, '').replace(/[(:,;]\s*$/, '').replace(/\(\s*\)/g, '').trim();
  if (!s || s.length < 3 || !/[a-zñ]/i.test(s)) return null;
  const a = emparejar(s);
  if (gramos == null && cantidad != null) gramos = Math.round(cantidad * (unidadG || a?.r || 100));
  let estimado = false;
  if (gramos == null && a) { gramos = a.r; estimado = true; }
  const nombre = s.charAt(0).toUpperCase() + s.slice(1);
  const macros = a && gramos ? deAlimento(a, gramos) : { kcal: 0, prot: 0, carb: 0, grasa: 0 };
  return { nombre, gramos, ref: a?.nombre || null, ...(estimado ? { estimado } : {}), ...macros };
}

// Recalcula macros de un alimento a partir de su referencia y gramos.
export function recalcular(al) {
  const a = ALIMENTOS.find((x) => x.nombre === al.ref);
  return a && al.gramos ? { ...al, ...deAlimento(a, al.gramos) } : al;
}

// Separa varios alimentos de una misma línea: "150 g salmón con 200 g boniato", "pan + 40 g jamón"
const trocear = (l) => l.split(/\s*\+\s*|\s*,\s*(?=[^,]*[a-zñ])|\s+(?:con|y)\s+(?=(?:\d+(?:[.,]\d+)?\s*(?:g|gr|ml)\b|\d+\s+[a-zñ]))/i).filter(Boolean);

// Texto → plan { dias: [{ nombre, comidas: [{ momento, opciones: [{ alimentos: [] }] }] }], notas }
export function leerDieta(texto) {
  const lineas = String(texto).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const dias = [];
  let dia = null, comida = null, opcion = null;
  const notas = [];
  const nuevoDia = (nombre) => { dia = { nombre, comidas: [] }; dias.push(dia); comida = null; opcion = null; };
  const nuevaComida = (momento) => {
    if (!dia) nuevoDia('Todos los días');
    comida = dia.comidas.find((c) => c.momento === momento);
    if (!comida) { comida = { momento, opciones: [] }; dia.comidas.push(comida); }
    opcion = { alimentos: [] }; comida.opciones.push(opcion);
  };

  for (const original of lineas) {
    // Una línea de tabla puede traer varias celdas separadas por " | "
    for (let l of original.split(/\s\|\s/)) {
      l = l.trim(); if (!l) continue;
      const n = norm(l).replace(/^[\s•\-–—*·●]+/, '');
      const d = n.match(DIA_RE);
      if (d && n.length < 30) { nuevoDia(DIAS.find((x) => norm(x) === d[1])); continue; }
      const m = MOMENTOS_RE.find(([, re]) => re.test(n));
      if (m) {
        nuevaComida(m[0]);
        const resto = l.replace(/^[^:]*?(desayuno|media mañana|almuerzo|comida|merienda|cena|recena|snack|pre[\s-]?entreno|post[\s-]?entreno)[^:]*:?\s*/i, '').replace(/^\(?\d{1,2}[:.h]\d{0,2}\)?\s*/, '');
        trocear(resto).forEach((p) => { const a = leerAlimento(p); if (a) opcion.alimentos.push(a); });
        continue;
      }
      if (OPCION_RE.test(n) && comida) {
        if (opcion.alimentos.length) { opcion = { alimentos: [] }; comida.opciones.push(opcion); }
        const resto = l.replace(/^(opci[oó]n|alternativa|opc\.?)\s*[a-z0-9]*\s*[:.)-]?\s*|^o\s+bien\s*:?\s*/i, '');
        trocear(resto).forEach((p) => { const a = leerAlimento(p); if (a) opcion.alimentos.push(a); });
        continue;
      }
      if (/^(nota|notas|observaciones|recomendaciones|importante|consejos?)\b/.test(n)) { notas.push(l); comida = null; continue; }
      if (NO_ALIMENTO.test(n) || /^\d+([.,]\d+)?\s*(kcal|%)/.test(n) || !comida) continue;
      // Alimento: puede traer varios separados por "+" o ","
      trocear(l).forEach((p) => { const a = leerAlimento(p); if (a) opcion.alimentos.push(a); });
    }
  }
  dias.forEach((d) => {
    d.comidas = d.comidas.map((c) => ({ ...c, opciones: c.opciones.filter((o) => o.alimentos.length) })).filter((c) => c.opciones.length)
      .sort((a, b) => ORDEN_MOMENTOS.indexOf(a.momento) - ORDEN_MOMENTOS.indexOf(b.momento));
  });
  return { dias: dias.filter((d) => d.comidas.length), notas: notas.slice(0, 12).join('\n') };
}

// Totales de un día tomando la primera opción (o la elegida) de cada comida.
export const totalComida = (c, i = 0) => sumar((c.opciones[i] || c.opciones[0])?.alimentos || []);
export const totalDia = (d, elegidas = {}) => sumar(d.comidas.map((c) => totalComida(c, elegidas[c.momento] || 0)));

// Día de la dieta que toca en una fecha.
export function diaDeDieta(plan, fecha) {
  if (!plan?.dias?.length) return null;
  const nombre = DIAS[(new Date(fecha + 'T12:00').getDay() + 6) % 7];
  return plan.dias.find((d) => d.nombre === nombre) || plan.dias.find((d) => d.nombre === 'Todos los días') || plan.dias[0];
}

// Saca el texto de un PDF en el navegador, línea a línea (las celdas de una misma fila se separan con " | ").
export async function textoDePdf(file) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const { items } = await page.getTextContent();
    const filas = [];
    items.filter((it) => it.str.trim()).forEach((it) => {
      const y = it.transform[5], x = it.transform[4];
      let f = filas.find((r) => Math.abs(r.y - y) < 3);
      if (!f) { f = { y, celdas: [] }; filas.push(f); }
      f.celdas.push({ x, w: it.width, s: it.str });
    });
    filas.sort((a, b) => b.y - a.y).forEach((f) => {
      f.celdas.sort((a, b) => a.x - b.x);
      let linea = '', fin = null;
      f.celdas.forEach((c) => { if (fin != null) linea += c.x - fin > 25 ? ' | ' : c.x - fin > 1 ? ' ' : ''; linea += c.s; fin = c.x + c.w; });
      out.push(linea.trim());
    });
  }
  return out.join('\n');
}

// ——— Recetario (recetas por tipo de comida, con cantidades y macros por persona) ———
const n2 = (s) => { const t = String(s).replace(/\s/g, ''); return Number((/\d\.\d{3}(?!\d)/.test(t) && !/,/.test(t) ? t.replace(/\./g, '') : t.replace(/\./g, '').replace(',', '.')).replace(/[^\d.-]/g, '')); };
const celdas = (l) => l.split(/\s*\|\s*/).map((c) => c.trim()).filter(Boolean);
const PIE = /p[aá]gina\s+\d+\s*$/i;
const MACRO_FILA = { calorias: 'kcal', proteinas: 'prot', grasas: 'grasa', hidratos: 'carb' };

export const esRecetario = (t) => /Tipo de comida\s*:/i.test(t) && /INGREDIENTES PARA/i.test(t);

export function momentoDeTipo(tipo) {
  const t = norm(tipo);
  if (/cena/.test(t)) return 'Cena';
  if (/merienda|desayuno/.test(t)) return 'Merienda';
  if (/comida/.test(t)) return 'Comida';
  return 'Otro';
}

export function leerRecetario(texto) {
  const L = String(texto).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const personas = [];
  const objetivos = {}; // persona -> {kcal, prot, grasa, carb}
  const objetivosComida = {}; // persona -> tipo -> {...}
  const recetas = [];
  const alimentos = [];

  // Objetivos diarios
  const iObj = L.findIndex((l) => /^objetivos diarios/i.test(l));
  if (iObj >= 0) {
    const cab = celdas(L[iObj + 1]); cab.forEach((p) => { if (!personas.includes(p)) personas.push(p); objetivos[p] = {}; });
    for (let i = iObj + 2; i < iObj + 8 && L[i]; i++) {
      const c = celdas(L[i]); const k = MACRO_FILA[norm(c[0])];
      if (k) cab.forEach((p, j) => { objetivos[p][k] = n2(c[j + 1] || ''); });
    }
  }
  const iTipo = L.findIndex((l) => /^objetivos por tipo de comida/i.test(l));
  if (iTipo >= 0) {
    const cab = celdas(L[iTipo + 1]).slice(1);
    for (let i = iTipo + 2; i < iTipo + 8 && L[i] && /kcal/.test(L[i]); i++) {
      const c = celdas(L[i]);
      cab.forEach((p, j) => {
        const m = (c[j + 1] || '').match(/([\d.,]+)\s*kcal\D+([\d.,]+)\s*P\D+([\d.,]+)\s*G\D+([\d.,]+)\s*C/i);
        if (m) ((objetivosComida[p] ||= {})[c[0]] = { kcal: n2(m[1]), prot: n2(m[2]), grasa: n2(m[3]), carb: n2(m[4]) });
      });
    }
  }

  // Recetas
  for (let i = 0; i < L.length; i++) {
    const mt = L[i].match(/^Tipo de comida\s*:\s*([^·|]+?)\s*(?:[·|]\s*Origen\s*:\s*(.+))?$/i);
    if (!mt) continue;
    // Título: líneas desde el último pie de página o encabezado de sección
    const tit = [];
    for (let k = i - 1; k >= 0 && tit.length < 3; k--) {
      if (PIE.test(L[k]) || /^(comidas principales|meriendas?( y desayunos)?|cenas|desayunos)$/i.test(L[k]) || /^Tipo de comida/i.test(L[k])) break;
      tit.unshift(L[k]);
    }
    const r = { nombre: tit.join(' ').replace(/\s+/g, ' '), tipo: mt[1].trim(), origen: (mt[2] || '').replace(/^receta\s+/i, '').trim(), ingredientes: {}, macros: {}, valoracion: {}, alGusto: '', preparacion: '', nota: '' };
    let j = i + 1, seccion = null, persona = null, cabMacros = [];
    for (; j < L.length && !/^Tipo de comida/i.test(L[j]); j++) {
      const l = L[j];
      if (PIE.test(l)) { if (L[j + 2] && /^Tipo de comida/i.test(L[j + 2])) break; continue; }
      const ing = l.match(/^INGREDIENTES PARA\s+(.+)$/i);
      if (ing) { persona = ing[1].trim(); persona = personas.find((p) => norm(p) === norm(persona)) || persona.charAt(0) + persona.slice(1).toLowerCase(); if (!personas.includes(persona)) personas.push(persona); r.ingredientes[persona] = []; seccion = 'ing'; continue; }
      if (/^CANTIDADES TOTALES/i.test(l)) { seccion = 'total'; continue; }
      if (/^MACRONUTRIENTES/i.test(l)) { seccion = 'macros'; continue; }
      if (/^COMPARACI[OÓ]N/i.test(l)) { seccion = 'comp'; continue; }
      if (/^PREPARACI[OÓ]N/i.test(l)) { seccion = 'prep'; continue; }
      if (/^VALORACI[OÓ]N FINAL/i.test(l)) { seccion = 'final'; continue; }
      if (/^Al gusto/i.test(l)) { r.alGusto = l.replace(/^Al gusto[^:]*:\s*/i, ''); seccion = 'gusto'; continue; }
      if (seccion === 'gusto') { r.alGusto += ' ' + l; continue; }
      if (seccion === 'ing') {
        const c = celdas(l);
        if (/^ingrediente$/i.test(c[0])) continue;
        const q = (c[1] || '').match(/^([\d.,]+)\s*(g|ml|ud|uds|unidad(?:es)?|porci[oó]n(?:es)?|lonchas?|rebanadas?)?\.?$/i);
        if (q) r.ingredientes[persona].push({ nombre: c[0], cantidad: n2(q[1]), unidad: (q[2] || 'g').toLowerCase(), como: c[2] || '' });
        else if (r.ingredientes[persona].length && c.length === 1) r.ingredientes[persona][r.ingredientes[persona].length - 1].nombre += ' ' + c[0];
        continue;
      }
      if (seccion === 'macros') {
        const c = celdas(l);
        if (/^nutriente$/i.test(c[0])) { cabMacros = c.slice(1).map((p) => personas.find((x) => norm(p) === norm(x) || norm(p).startsWith(norm(x) + ' ')) || p.replace(/\s*\(.*\)$/, '')); continue; }
        const k = MACRO_FILA[norm(c[0])];
        if (k) cabMacros.forEach((p, x) => { if (c[x + 1] && /\d/.test(c[x + 1])) (r.macros[p] ||= {})[k] = n2(c[x + 1]); });
        continue;
      }
      if (seccion === 'comp') {
        const c = celdas(l);
        if (/^valoraci[oó]n$/i.test(c[0])) c.slice(1).forEach((v, x) => { const p = Object.keys(r.macros)[x]; if (p) r.valoracion[p] = v; });
        continue;
      }
      if (seccion === 'prep') { r.preparacion += (r.preparacion ? ' ' : '') + l; continue; }
      if (seccion === 'final') { r.nota += (r.nota ? ' ' : '') + l; continue; }
    }
    // Si un nombre de persona viene solo con macros ("solo Ibai") la ponemos igualmente
    Object.keys(r.macros).forEach((p) => { if (!personas.includes(p)) personas.push(p); });
    if (r.nombre) recetas.push(r);
    i = j - 1;
  }

  // Anexo de valores nutricionales (por 100 g): nombre + kcal, proteína, grasa, hidratos
  const iAnexo = L.findIndex((l) => /^anexo/i.test(l));
  if (iAnexo >= 0) {
    let pend = '';
    const cabA = norm(L.slice(iAnexo, iAnexo + 4).find((l) => /prot/i.test(l)) || 'prot grasa hidr');
    const orden = ['prot', 'grasa', 'hidr'].map((k) => [k, cabA.indexOf(k)]).sort((a, b) => a[1] - b[1]).map(([k]) => k);
    const fila = (nombre, kcal, a, b, c) => { const v = { [orden[0]]: n2(a), [orden[1]]: n2(b), [orden[2]]: n2(c) }; return { nombre: nombre.trim(), kcal: n2(kcal), p: v.prot, g: v.grasa, c: v.hidr, r: 100, grupo: 'Tu nutricionista' }; };
    for (let i = iAnexo + 1; i < L.length; i++) {
      const l = L[i];
      if (PIE.test(l) || /^fuentes/i.test(l)) { pend = ''; continue; }
      const plano = l.replace(/\|/g, ' ');
      const m = plano.match(/^(.*?[a-zñ)%.])\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)(?:\s|$)/i);
      const solo = plano.match(/^(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)(?:\s|$)/);
      if (m && !/^(alimento|ingrediente)/i.test(m[1])) { alimentos.push(fila(m[1], m[2], m[3], m[4], m[5])); pend = ''; }
      else if (solo && pend) { alimentos.push(fila(pend, solo[1], solo[2], solo[3], solo[4])); pend = ''; }
      else if (!/^(alimento|ingrediente|nombre)/i.test(l) && !/^\d/.test(plano) && plano.length < 60) pend = (pend + ' ' + celdas(l)[0]).trim();
      else if (alimentos.length && /^\(/.test(l)) alimentos[alimentos.length - 1].nombre += ' ' + l;
    }
  }
  return { tipo: 'recetario', personas, objetivos, objetivosComida, recetas, alimentos };
}

// Objetivo del día según la dieta o el recetario guardado (null si no hay).
export function objetivoDeDieta(plan, fecha) {
  if (!plan) return null;
  const r = (x) => Math.round(Number(x) || 0);
  let o = null;
  if (plan.tipo === 'recetario') o = plan.objetivos?.[plan.persona || plan.personas?.[0]];
  else { const d = diaDeDieta(plan, fecha); if (d) o = totalDia(d); }
  return o?.kcal ? { kcal: r(o.kcal), prot: r(o.prot), carb: r(o.carb), grasa: r(o.grasa) } : null;
}
