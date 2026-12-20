// Modelo animado de los ejercicios: siempre el mismo muñeco y el mismo estilo (lámina con contorno).
// Proporciones según Winter (Biomechanics and Motor Control of Human Movement), estatura ~170 unidades.
// Vista lateral (por defecto, mirando a la derecha) o de frente (ej.vista = 'frente').
// Cada ejercicio se describe con posiciones clave: cadera, inclinación del tronco y dónde están manos y pies.
// Codos y rodillas se calculan solos (cinemática inversa de dos segmentos) y la animación interpola entre posiciones.
// "esc" acorta un segmento cuando apunta hacia fuera del plano del dibujo (p. ej. el brazo abierto en el press banca).
// "curva" redondea (+) o arquea (−) la columna.

export const ANCHO = 240;
export const ALTO = 234;
export const VISTA = '0 -14 240 234'; // viewBox: deja sitio por encima para barras por encima de la cabeza
export const SUELO = 205;
export const TOBILLO = 198; // altura del tobillo con el pie apoyado

export const L = { tronco: 49, cuello: 8, cabeza: 10.5, brazo: 31, antebrazo: 25, muslo: 42, pierna: 42, punta: 19, talon: 6 };
const MED_CADERA = 9; // media anchura entre caderas (vista de frente)
const MED_HOMBRO = 17;

export const TEMAS = {
  lamina: { cerca: '#F7F4EF', lejos: '#E6E2DB', musc: '#E25B4F', muscLejos: '#EFB0A8', borde: '#1F2937', bordeLejos: '#9CA3AF', hierro: '#2A313A', barra: '#6B7280', mueble: '#D3D9DF', muebleB: '#8C96A0', suelo: '#9CA3AF', goma: '#E25B4F', agua: '#BFDBFE' },
  ilustra: { cerca: '#FFFFFF', lejos: '#E4E9F3', musc: '#4F86EA', muscLejos: '#AFC6F4', borde: '#14214B', bordeLejos: '#8D9BBA', grosor: 1.7, pantalon: '#14214B', pantalonLejos: '#46557F', pelo: '#14214B', hierro: '#3A4666', barra: '#7C879E', mueble: '#E3E7EF', muebleB: '#14214B', suelo: '#C9D0DE', goma: '#4F86EA', agua: '#BFDBFE' },
  grafito: { cerca: '#3F4A52', lejos: '#B4BEC5', musc: '#E8553D', muscLejos: '#F2A493', hierro: '#2B3238', barra: '#7B868E', mueble: '#C3CBD1', muebleB: '#8C96A0', suelo: '#C5CDD2', goma: '#E8553D', agua: '#BFDBFE' },
};
export const TEMA = 'lamina';

const rad = (g) => (g * Math.PI) / 180;
const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mezcla = (a, b, t) => a + (b - a) * t;

// Codo o rodilla: de las dos soluciones posibles se queda con la que va hacia "pref".
export function ik(a, obj, l1, l2, pref) {
  const d = Math.min(Math.max(dist(a, obj), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const base = Math.atan2(obj[1] - a[1], obj[0] - a[0]);
  const off = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const cand = [base + off, base - off].map((ang) => [a[0] + l1 * Math.cos(ang), a[1] + l1 * Math.sin(ang)]);
  const medio = [(a[0] + obj[0]) / 2, (a[1] + obj[1]) / 2];
  const puntua = (j) => (j[0] - medio[0]) * pref[0] + (j[1] - medio[1]) * pref[1];
  const junta = puntua(cand[0]) >= puntua(cand[1]) ? cand[0] : cand[1];
  const ang2 = Math.atan2(obj[1] - junta[1], obj[0] - junta[0]);
  return [junta, [junta[0] + l2 * Math.cos(ang2), junta[1] + l2 * Math.sin(ang2)]];
}

export const hombroDe = (cadera, tronco) => [cadera[0] + L.tronco * Math.sin(rad(tronco)), cadera[1] - L.tronco * Math.cos(rad(tronco))];

const resolver = (obj, partes) => (Array.isArray(obj) ? obj : suma(partes[obj.de], obj.d));

// Articulaciones de una posición. Vista lateral: N = lado cercano, F = lado lejano.
// Vista de frente: N = lado izquierdo del dibujo, F = lado derecho.
export function esqueleto(p, frente = false) {
  const cad = p.cadera;
  const tr = p.tronco || 0;
  const hombro = hombroDe(cad, tr);
  const ac = rad(tr + (p.cabeza || 0));
  const cuello = [hombro[0] + L.cuello * Math.sin(ac), hombro[1] - L.cuello * Math.cos(ac)];
  const cabeza = [cuello[0] + L.cabeza * 0.9 * Math.sin(ac), cuello[1] - L.cabeza * 0.9 * Math.cos(ac)];
  const perp = [Math.cos(rad(tr)), Math.sin(rad(tr))];
  const partes = { hombro, cadera: cad, cabeza };
  const e = p.esc || {};
  const lado = (s) => {
    const signo = s === 'N' ? -1 : 1;
    const cadL = frente ? [cad[0] + signo * MED_CADERA * perp[0], cad[1] + signo * MED_CADERA * perp[1]] : cad;
    const enc = p.encoger || 0;
    const homL0 = frente ? [hombro[0] + signo * MED_HOMBRO * perp[0], hombro[1] + signo * MED_HOMBRO * perp[1]] : hombro;
    const homL = [homL0[0] + enc * Math.sin(rad(tr)), homL0[1] - enc * Math.cos(rad(tr))];
    const es = p['esc' + s] || {};
    const k = (n) => L[n] * (es[n] ?? e[n] ?? 1);
    const espejo = (v) => (frente && v ? [signo * v[0], v[1]] : v);
    const prefR = p['rodilla' + s] || espejo(p.rodilla) || (frente ? [signo * 0.3, -0.2] : [1, 0]);
    const prefC = p['codo' + s] || espejo(p.codo) || (frente ? [signo, 0.4] : [-0.4, 1]);
    const [r, tob] = ik(cadL, resolver(p['pie' + s], partes), k('muslo'), k('pierna'), prefR);
    const [c, mano] = ik(homL, resolver(p['mano' + s], partes), k('brazo'), k('antebrazo'), prefC);
    const ap = rad(p['puntaPie' + s] ?? p.puntaPie ?? 0);
    const angPie = frente ? rad(90 - signo * 30) : ap;
    const largo = frente ? 7 : L.punta;
    const punta = [tob[0] + largo * Math.cos(angPie), tob[1] + largo * Math.sin(angPie) + (frente ? 0 : 5)];
    const talon = frente ? tob : [tob[0] - L.talon * Math.cos(ap), tob[1] - L.talon * Math.sin(ap) + 5];
    return { cadera: cadL, hombro: homL, rodilla: r, tobillo: tob, punta, talon, codo: c, mano };
  };
  return { cadera: cad, hombro, cuello, cabeza, ac, tr, supino: !!p.supino, N: lado('N'), F: lado('F') };
}

function mezclaPose(a, b, t) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[k] ?? b[k];
    const vb = b[k] ?? a[k];
    if (typeof va === 'number') out[k] = mezcla(va, typeof vb === 'number' ? vb : va, t);
    else if (Array.isArray(va) && Array.isArray(vb)) out[k] = va.map((x, i) => mezcla(x, vb[i], t));
    else if (va && vb && va.de && vb.de && va.de === vb.de) out[k] = { de: va.de, d: va.d.map((x, i) => mezcla(x, vb.d[i], t)) };
    else if (va && vb && typeof va === 'object' && !va.de && !Array.isArray(va)) { const o = {}; for (const q of new Set([...Object.keys(va), ...Object.keys(vb)])) o[q] = mezcla(va[q] ?? 1, vb[q] ?? 1, t); out[k] = o; }
    else out[k] = t < 0.5 ? va : vb;
  }
  return out;
}

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const suaveSeno = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);

// Posición en el instante "ms".
// Normal: de la primera posición a la última y vuelta, con pausas en los extremos.
// En bucle (correr, pedalear, círculos): 0 → 1 → … → n → 0 sin pausas.
export function poseEn(ej, ms) {
  const k = ej.k;
  if (k.length === 1) return k[0];
  if (ej.bucle) {
    const tramo = ej.tramo || 350;
    const total = k.length * tramo;
    const pos = (ms % total) / tramo;
    const i = Math.floor(pos);
    return mezclaPose(k[i], k[(i + 1) % k.length], ej.lineal ? pos - i : suaveSeno(pos - i));
  }
  const tramo = ej.tramo || 1000;
  const pausa = ej.pausa ?? 400;
  const ida = (k.length - 1) * tramo;
  const ciclo = 2 * (ida + pausa);
  const t = ms % ciclo;
  let pos;
  if (t < pausa) pos = 0;
  else if (t < pausa + ida) pos = (t - pausa) / tramo;
  else if (t < 2 * pausa + ida) pos = k.length - 1;
  else pos = (k.length - 1) - (t - 2 * pausa - ida) / tramo;
  const i = Math.min(Math.floor(pos), k.length - 2);
  return mezclaPose(k[i], k[i + 1], suave(Math.min(Math.max(pos - i, 0), 1)));
}
export const duracionCiclo = (ej) => (ej.bucle ? ej.k.length * (ej.tramo || 350) : 2 * ((ej.k.length - 1) * (ej.tramo || 1000) + (ej.pausa ?? 400)));

// ---------- Dibujo ----------
const f = (n) => Math.round(n * 10) / 10;
const P = (q) => `${f(q[0])} ${f(q[1])}`;
const linea = (a, b, w, c, extra = '') => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const circulo = (p, r, c, extra = '') => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="${c}"${extra ? ' ' + extra : ''}/>`;

function capsulaPts(a, b, ra, rb) {
  const dx = b[0] - a[0]; const dy = b[1] - a[1]; const d = Math.hypot(dx, dy);
  if (d < 0.5) return null;
  const ux = dx / d; const uy = dy / d;
  const s = Math.max(-0.95, Math.min(0.95, (ra - rb) / d)); const k = Math.sqrt(1 - s * s);
  const n1 = [ux * s - uy * k, uy * s + ux * k]; const n2 = [ux * s + uy * k, uy * s - ux * k];
  return { p1: [a[0] + n1[0] * ra, a[1] + n1[1] * ra], p2: [b[0] + n1[0] * rb, b[1] + n1[1] * rb], p3: [b[0] + n2[0] * rb, b[1] + n2[1] * rb], p4: [a[0] + n2[0] * ra, a[1] + n2[1] * ra] };
}
// Segmento con forma (más ancho en un extremo que en otro) y extremos redondeados.
function capsula(a, b, ra, rb, c, extra = '') {
  const q = capsulaPts(a, b, ra, rb);
  if (!q) return circulo(a, Math.max(ra, rb), c, extra.trim());
  return `<path d="M${P(q.p1)}L${P(q.p2)}A${rb} ${rb} 0 0 0 ${P(q.p3)}L${P(q.p4)}A${ra} ${ra} 0 0 0 ${P(q.p1)}Z" fill="${c}"${extra}/>`;
}
// Mitad de un segmento (para marcar un músculo de un solo lado: bíceps, cuádriceps, gemelo…).
function mitad(a, b, ra, rb, lado, c) {
  const q = capsulaPts(a, b, ra * 0.92, rb * 0.92);
  if (!q) return '';
  const [x1, x2] = lado > 0 ? [q.p1, q.p2] : [q.p4, q.p3];
  return `<path d="M${P(a)}L${P(b)}L${P(x2)}L${P(x1)}Z" fill="${c}"/>`;
}
// ¿En qué lado de la recta a→b queda q? Devuelve +1 si coincide con el lado p1/p2 de capsulaPts.
function ladoDe(a, b, q) {
  const cruz = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  return cruz >= 0 ? 1 : -1;
}

// Perfil del tronco (t: 0 = cadera, 1 = hombro). De lado: v > 0 pecho/abdomen, v < 0 espalda/glúteo.
const PERFIL_DELANTE = [[-0.1, 6], [0.05, 9.5], [0.3, 10.5], [0.5, 10.5], [0.7, 12.5], [0.85, 14], [0.97, 11], [1.08, 4]];
const PERFIL_DETRAS = [[-0.1, -6], [-0.04, -12.5], [0.12, -13.5], [0.3, -10], [0.5, -10.5], [0.75, -12], [0.95, -11.5], [1.08, -4]];
const PERFIL_FRENTE = [[-0.12, 9], [0.02, 14], [0.3, 12.5], [0.55, 13], [0.8, 16], [0.95, 17.5], [1.05, 14], [1.1, 7]];
function interp(perfil, t) {
  if (t <= perfil[0][0]) return perfil[0][1];
  for (let i = 1; i < perfil.length; i++) if (t <= perfil[i][0]) { const [t0, v0] = perfil[i - 1]; const [t1, v1] = perfil[i]; return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); }
  return perfil[perfil.length - 1][1];
}
// Curva suave cerrada que pasa por los puntos medios (B-spline cuadrática).
function caminoSuave(pts) {
  const n = pts.length;
  const m = (i) => { const a = pts[(i + n) % n]; const b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  let d = `M${P(m(0))}`;
  for (let i = 1; i <= n; i++) d += `Q${P(pts[i % n])} ${P(m(i))}`;
  return d + 'Z';
}
function puntosTronco(s, frente, curva = 0) {
  const u = [s.hombro[0] - s.cadera[0], s.hombro[1] - s.cadera[1]];
  const sg = s.supino ? -1 : 1;
  const fr = [(-u[1] / L.tronco) * sg, (u[0] / L.tronco) * sg];
  const pt = (t, v) => [s.cadera[0] + u[0] * t + fr[0] * v, s.cadera[1] + u[1] * t + fr[1] * v];
  const T = [-0.1, -0.02, 0.1, 0.25, 0.4, 0.55, 0.7, 0.82, 0.93, 1.02, 1.08];
  const sesgo = (t) => -curva * Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
  const delante = (t) => (frente ? interp(PERFIL_FRENTE, t) : interp(PERFIL_DELANTE, t) + sesgo(t) * 0.6);
  const detras = (t) => (frente ? -interp(PERFIL_FRENTE, t) : interp(PERFIL_DETRAS, t) + sesgo(t));
  return { pt, T, delante, detras };
}
function tronco(s, frente, curva, c, extra) {
  const { pt, T, delante, detras } = puntosTronco(s, frente, curva);
  const pts = [...T.map((t) => pt(t, delante(t))), ...[...T].reverse().map((t) => pt(t, detras(t)))];
  return `<path d="${caminoSuave(pts)}" fill="${c}"${extra}/>`;
}
// Zona del tronco marcada como músculo trabajado.
function zonaTronco(s, frente, curva, zona, c) {
  const { pt, delante, detras } = puntosTronco(s, frente, curva);
  const z = { pecho: [0.62, 0.98, 0.15, 0.95, 'd'], abdomen: [0.05, 0.6, 0.1, 0.92, 'd'], espalda: [0.4, 1.0, 0.1, 0.92, 't'], lumbar: [0.0, 0.45, 0.1, 0.9, 't'] }[zona];
  if (!z) return '';
  const [t0, t1, a, b, lado] = z;
  if (frente && lado === 't') return '';
  const fn = lado === 'd' ? delante : detras;
  const ext = []; const int = [];
  for (let i = 0; i <= 7; i++) {
    const t = t0 + ((t1 - t0) * i) / 7;
    const v = fn(t);
    ext.push(pt(t, v * b));
    int.push(pt(t, frente ? -v * b : v * a));
  }
  return `<path d="${caminoSuave([...ext, ...int.reverse()])}" fill="${c}"/>`;
}

// ---------- Material ----------
function material(m, s, capa, C, frente) {
  const medio = () => [(s.N.mano[0] + s.F.mano[0]) / 2, (s.N.mano[1] + s.F.mano[1]) / 2];
  const punto = (n) => ({ manoN: s.N.mano, manoF: s.F.mano, pieN: s.N.punta, pieF: s.F.punta, tobilloN: s.N.tobillo, tobilloF: s.F.tobillo, rodillaN: s.N.rodilla, rodillaF: s.F.rodilla, codoN: s.N.codo, medio: medio(), cadera: s.cadera, hombro: s.hombro, cabeza: s.cabeza }[n]);
  const pos = (q) => {
    if (Array.isArray(q)) return q;
    if (q && q.de) return suma(punto(q.de) || s.hombro, q.d);
    return punto(q) || s.N.mano;
  };
  const B = ` stroke="${C.muebleB}" stroke-width="1.3"`;
  const o = [];
  const def = { barra: 'frente', barraLarga: 'frente', mancuerna: 'frente', kettlebell: 'frente', balon: 'frente', mazo: 'frente', cuerda: 'frente', goma: 'frente', gomaRodillas: 'frente', trx: 'frente', comba: 'frente', landmine: 'frente', polea: 'fondo', cable: 'frente', disco: 'frente' };
  const cap = m.capa || def[m.t] || 'fondo';
  if (m.t === 'mancuerna') { if (capa !== 'frente' && capa !== 'medio') return ''; } else if (cap !== capa) return '';
  switch (m.t) {
    case 'banco': {
      const [x, y] = m.p; const w = m.w || 100; const ang = m.ang || 0; const h = 10;
      o.push(`<g transform="rotate(${-ang} ${x} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${C.mueble}"${B}/></g>`);
      const fin = [x + w * Math.cos(rad(ang)), y - w * Math.sin(rad(ang))];
      if (m.patas !== false) o.push(linea([x + 14, y + h - 1], [x + 14, SUELO], 5, C.muebleB), linea([fin[0] - 14, Math.max(fin[1], y) + h], [fin[0] - 14, SUELO], 5, C.muebleB));
      break;
    }
    case 'caja': { const [x, y] = m.p; o.push(`<rect x="${x}" y="${y}" width="${m.w || 40}" height="${m.h ?? SUELO - y}" rx="3" fill="${C.mueble}"${B}/>`); break; }
    case 'barraFija': o.push(linea([m.p[0] - (m.w || 60), m.p[1]], [m.p[0] + (m.w || 60), m.p[1]], 3, C.barra), circulo(m.p, 3.5, C.hierro)); break;
    case 'paralelas': o.push(linea([m.p[0] - 45, m.p[1]], [m.p[0] + 45, m.p[1]], 5, C.muebleB), linea([m.p[0] - 34, m.p[1]], [m.p[0] - 34, SUELO], 4, C.muebleB), linea([m.p[0] + 34, m.p[1]], [m.p[0] + 34, SUELO], 4, C.muebleB)); break;
    case 'barra': {
      const r = m.r || 22;
      if (frente) { const mm = m.en ? pos(m.en) : medio(); const w = m.w || 62; o.push(linea([mm[0] - w - 8, mm[1]], [mm[0] + w + 8, mm[1]], 3, C.barra), `<rect x="${f(mm[0] - w - 5)}" y="${f(mm[1] - r)}" width="9" height="${2 * r}" rx="2" fill="${C.hierro}"/><rect x="${f(mm[0] + w - 4)}" y="${f(mm[1] - r)}" width="9" height="${2 * r}" rx="2" fill="${C.hierro}"/>`); break; }
      const c = pos(m.en || 'manoN');
      o.push(circulo(c, r - 3, 'none', `stroke="${C.hierro}" stroke-width="6"`), circulo(c, r - 9, 'none', `stroke="${C.barra}" stroke-width="1.5" opacity=".7"`), circulo(c, 3.6, C.hierro));
      break;
    }
    case 'barraLarga': { const c = pos(m.en || 'manoN'); o.push(circulo(c, 4.5, C.hierro)); break; }
    case 'disco': { const c = pos(m.en || 'medio'); o.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${m.rx || 4}" ry="${m.r || 14}" fill="${C.hierro}"/>`); break; }
    case 'mancuerna': {
      const lados = m.lado === 'ambos' ? ['N', 'F'] : [m.lado || 'N'];
      for (const l of lados) {
        const lejos = l === 'F' && !frente;
        if ((lejos && capa !== 'medio') || (!lejos && capa !== 'frente')) continue;
        const c = s[l].mano;
        if ((frente && !m.redonda) || m.larga) {
          const a = m.ang ?? 0; const d = [Math.cos(rad(a)), Math.sin(rad(a))];
          const at = (k) => [c[0] + d[0] * k, c[1] + d[1] * k];
          o.push(linea(at(-9), at(9), 3, C.barra), capsula(at(-12), at(-7), 5, 5, lejos ? C.lejos : C.hierro), capsula(at(7), at(12), 5, 5, lejos ? C.lejos : C.hierro));
        } else o.push(circulo(c, 8, lejos ? C.lejos : C.hierro, lejos ? `stroke="${C.bordeLejos}" stroke-width="1"` : ''), circulo(c, 2.4, C.barra));
      }
      break;
    }
    case 'kettlebell': {
      const c = m.en ? pos(m.en) : m.ambas ? medio() : s.N.mano; const arriba = m.arriba; const dy = arriba ? -12 : 12;
      o.push(`<path d="M${f(c[0] - 5)} ${f(c[1] + (arriba ? -2 : 2))} Q${f(c[0])} ${f(c[1] + (arriba ? 8 : -8))} ${f(c[0] + 5)} ${f(c[1] + (arriba ? -2 : 2))}" stroke="${C.hierro}" stroke-width="3" fill="none"/>`, circulo([c[0], c[1] + dy], 10, C.hierro));
      break;
    }
    case 'balon': { const c = m.en ? pos(m.en) : suma(medio(), [m.dx ?? 0, m.dy ?? 0]); const r = m.r || 11; o.push(circulo(c, r, C.hierro), `<path d="M${f(c[0] - r)} ${f(c[1])} Q${f(c[0])} ${f(c[1] + 5)} ${f(c[0] + r)} ${f(c[1])}" stroke="${C.barra}" stroke-width="1.2" fill="none"/>`); break; }
    case 'fitball': o.push(circulo(m.en ? pos(m.en) : m.p, m.r || 30, C.mueble, `stroke="${C.muebleB}" stroke-width="1.3"`)); break;
    case 'rodillo': { const c = m.en ? pos(m.en) : m.p; o.push(circulo(c, m.r || 8, C.mueble, `stroke="${C.muebleB}" stroke-width="1.3"`), circulo(c, 2, C.muebleB)); break; }
    case 'polea': o.push(`<rect x="${m.torre[0] - 9}" y="${m.torre[1]}" width="18" height="${SUELO - m.torre[1]}" rx="3" fill="${C.mueble}"${B}/>`); break;
    case 'cable': o.push(linea(m.anclaje, pos(m.en || 'manoN'), 1.6, C.hierro), circulo(m.anclaje, 3.5, C.hierro)); if (m.agarre) o.push(linea(suma(pos(m.en || 'manoN'), [-m.agarre, 0]), suma(pos(m.en || 'manoN'), [m.agarre, 0]), 3, C.hierro)); break;
    case 'goma': o.push(linea(pos(m.desde), pos(m.en || 'manoN'), 2.6, C.goma)); if (m.desde2) o.push(linea(pos(m.desde2), pos(m.en2 || 'manoF'), 2.6, C.goma)); break;
    case 'gomaRodillas': o.push(linea(s.N.rodilla, s.F.rodilla, 3, C.goma)); break;
    case 'trx': o.push(linea(m.anclaje, pos(m.en || 'manoN'), 2, C.hierro), circulo(m.anclaje, 3, C.hierro)); break;
    case 'landmine': { const c = pos(m.en || 'medio'); o.push(linea(m.pivote, c, 4, C.barra), circulo(m.pivote, 3.5, C.hierro), circulo(c, 7, C.hierro)); break; }
    case 'cuerda': { const a = pos(m.en || 'manoN'); const b = m.anclaje; const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (m.onda ?? 10)]; o.push(`<path d="M${P(a)} Q${P(mid)} ${P(b)}" stroke="${C.hierro}" stroke-width="3" fill="none"/>`); break; }
    case 'comba': { const a = s.N.mano; const b = s.F.mano; const y = m.y ?? SUELO + 1; o.push(`<path d="M${P(a)} Q${f((a[0] + b[0]) / 2 + (m.dx || 0))} ${f(y)} ${P(b)}" stroke="${C.hierro}" stroke-width="1.6" fill="none"/>`); break; }
    case 'mazo': { const a = medio(); const ang = m.ang ?? 0; const fin = [a[0] + 46 * Math.cos(rad(ang)), a[1] + 46 * Math.sin(rad(ang))]; const pp = [6 * Math.sin(rad(ang)), -6 * Math.cos(rad(ang))]; o.push(linea(a, fin, 3.5, '#8B5E34'), capsula(resta(fin, pp), suma(fin, pp), 5, 5, C.hierro)); break; }
    case 'neumatico': { const c = m.en ? pos(m.en) : [m.cx ?? m.p[0], m.cy ?? m.p[1]]; const ang = m.ang || 0; const w = m.w || 70; o.push(`<g transform="rotate(${-ang} ${f(c[0])} ${f(c[1])})"><rect x="${f(c[0] - w / 2)}" y="${f(c[1] - 9)}" width="${w}" height="18" rx="9" fill="${C.hierro}"/></g>`); break; }
    case 'trineo': { const x = m.x; o.push(`<path d="M${x} ${SUELO - 1} h46 l6 -6" stroke="${C.muebleB}" stroke-width="3" fill="none"/><rect x="${x + 6}" y="${SUELO - 20}" width="34" height="16" rx="2" fill="${C.mueble}"${B}/>`); if (m.palo) o.push(linea([x + (m.palo[0] < x ? 8 : 38), SUELO - 18], m.palo, 4, C.muebleB)); break; }
    case 'valla': o.push(linea([m.x, SUELO], [m.x, SUELO - (m.h || 28)], 3, C.muebleB), linea([m.x - 5, SUELO - (m.h || 28)], [m.x + 5, SUELO - (m.h || 28)], 4, C.goma)); break;
    case 'cinta': { const x = m.x ?? 40; const w = m.w || 140; o.push(`<rect x="${x}" y="${SUELO - 9}" width="${w}" height="9" rx="4.5" fill="${C.mueble}"${B}/>`, linea([x + w - 6, SUELO - 8], [x + w + 6, SUELO - 82], 5, C.muebleB), linea([x + w - 2, SUELO - 82], [x + w + 18, SUELO - 82], 6, C.muebleB)); break; }
    case 'bici': { const [cx, cy] = m.eje; o.push(linea([cx, cy], m.sillin, 5, C.muebleB), linea([m.sillin[0] - 9, m.sillin[1]], [m.sillin[0] + 9, m.sillin[1]], 6, C.mueble), linea([cx, cy], m.manillar, 5, C.muebleB), linea([cx - 45, SUELO], [cx + 55, SUELO], 6, C.muebleB), linea([cx - 30, SUELO], m.sillin, 5, C.muebleB), linea([cx + 40, SUELO], m.manillar, 5, C.muebleB), circulo([cx, cy], 12, 'none', `stroke="${C.muebleB}" stroke-width="2"`)); if (m.rueda) o.push(circulo(m.rueda, m.rr || 22, C.mueble, `stroke="${C.muebleB}" stroke-width="2"`)); break; }
    case 'remoErgo': { const as = m.asiento ? pos(m.asiento) : [s.cadera[0], SUELO - 22]; o.push(linea([18, SUELO - 12], [214, SUELO - 12], 5, C.muebleB), circulo([210, SUELO - 32], 18, C.mueble, `stroke="${C.muebleB}" stroke-width="1.3"`), `<rect x="${f(as[0] - 13)}" y="${SUELO - 22}" width="26" height="8" rx="3" fill="${C.mueble}"${B}/>`, `<rect x="168" y="${SUELO - 34}" width="6" height="24" rx="2" fill="${C.muebleB}" transform="rotate(-20 171 ${SUELO - 22})"/>`); break; }
    case 'escalones': for (let i = 0; i < 4; i++) o.push(`<rect x="${m.x + i * 22}" y="${SUELO - (i + 1) * 18}" width="${(4 - i) * 22}" height="18" fill="${C.mueble}"${B}/>`); break;
    case 'agua': o.push(`<path d="M6 ${m.y} q12 -4 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" stroke="${C.agua}" stroke-width="3" fill="none"/>`); break;
    case 'esterilla': o.push(`<rect x="${m.x ?? 20}" y="${SUELO - 2}" width="${m.w || 200}" height="4" rx="2" fill="${C.mueble}"/>`); break;
    case 'pared': o.push(`<rect x="${m.x}" y="16" width="9" height="${SUELO - 16}" fill="${C.mueble}"${B}/>`); break;
    case 'colchon': { const a = pos(m.a); const b = pos(m.b); o.push(capsula(a, b, m.r || 5.5, m.r || 5.5, C.mueble, B)); break; }
    case 'pad': { const c = pos(m.en); const w = m.w || 24; const h = m.h || 9; o.push(`<g transform="rotate(${m.ang || 0} ${f(c[0])} ${f(c[1])})"><rect x="${f(c[0] - w / 2)}" y="${f(c[1] - h / 2)}" width="${w}" height="${h}" rx="4" fill="${C.mueble}"${B}/></g>`); if (m.brazo) o.push(linea(m.brazo, c, 4, C.muebleB)); break; }
    case 'carril': o.push(linea([m.x, 18], [m.x, SUELO], 4, C.muebleB), linea([m.x - 2, 18], [m.x + 8, 18], 4, C.muebleB)); break;
    case 'maquina': {
      for (const [x, y, w, h, a = 0] of m.pads || []) o.push(`<g transform="rotate(${-a} ${x} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${C.mueble}"${B}/></g>`);
      for (const [a, b] of m.tubos || []) o.push(linea(a, b, 5, C.muebleB));
      for (const [a, b, r = 5.5] of m.colchones || []) o.push(capsula(a, b, r, r, C.mueble, B));
      break;
    }
    case 'rodilloMaq': { const c = pos(m.en); o.push(circulo(c, m.r || 6.5, C.mueble, `stroke="${C.muebleB}" stroke-width="1.3"`)); if (m.brazo) o.push(linea(m.brazo, c, 4, C.muebleB), circulo(m.brazo, 4, C.muebleB)); break; }
    case 'asa': { const c = pos(m.en || 'medio'); o.push(linea(suma(c, [-(m.w || 8), 0]), suma(c, [m.w || 8, 0]), 3.5, C.hierro)); if (m.brazo) o.push(linea(m.brazo, c, 4, C.muebleB), circulo(m.brazo, 4, C.muebleB)); break; }
    default: break;
  }
  return o.join('');
}

// ---------- SVG ----------
export function svgPose(ej, p, { suelo = true, tema = TEMA } = {}) {
  const C = TEMAS[tema] || TEMAS[TEMA];
  const frente = ej.vista === 'frente';
  const s = esqueleto(p, frente);
  const musc = new Set(ej.musc || []);
  const curva = p.curva || 0;
  const tr = (lejos) => (C.borde ? ` stroke="${lejos ? C.bordeLejos : C.borde}" stroke-width="${C.grosor || 1.3}" stroke-linejoin="round"` : '');
  const base = (lejos) => (lejos ? C.lejos : C.cerca);
  const mc = (lejos) => (lejos ? C.muscLejos : C.musc);
  const m = (k) => musc.has(k);

  const pie = (q, lejos) => (frente
    ? capsula(q.tobillo, q.punta, 4.2, 3.6, base(lejos), tr(lejos))
    : `<path d="M${f(q.talon[0])} ${f(q.talon[1] - 4)}L${f(q.tobillo[0])} ${f(q.tobillo[1] - 3)}L${f(q.punta[0])} ${f(q.punta[1] - 2)}L${f(q.punta[0])} ${f(q.punta[1] + 1)}L${f(q.talon[0])} ${f(q.talon[1] + 1)}Z" fill="${base(lejos)}"${tr(lejos)}/>`);

  const pierna = (q, lejos, izq) => {
    let o = pie(q, lejos) + capsula(q.rodilla, q.tobillo, 6.3, 4, base(lejos), tr(lejos));
    if (m('gemelo')) o += (frente ? capsula(q.rodilla, q.tobillo, 4.5, 2.8, mc(lejos)) : mitad(q.rodilla, q.tobillo, 6.3, 4, -ladoDe(q.rodilla, q.tobillo, q.punta), mc(lejos))) + capsula(q.rodilla, q.tobillo, 6.3, 4, 'none', tr(lejos));
    o += capsula(q.cadera, q.rodilla, 10, 6.5, m('muslo') ? mc(lejos) : base(lejos), tr(lejos));
    const recta = dist(q.cadera, q.tobillo) > 81;
    const ant = recta ? ladoDe(q.cadera, q.rodilla, suma(q.rodilla, [1, 0])) : -ladoDe(q.cadera, q.rodilla, q.tobillo);
    if (m('cuadriceps')) o += frente ? capsula(q.cadera, q.rodilla, 7.5, 4.6, mc(lejos)) : mitad(q.cadera, q.rodilla, 10, 6.5, ant, mc(lejos));
    if (m('isquios') && !frente) o += mitad(q.cadera, q.rodilla, 10, 6.5, -ant, mc(lejos));
    if (m('aductores') && frente) o += mitad(q.cadera, q.rodilla, 10, 6.5, izq ? 1 : -1, mc(lejos));
    if (m('abductores') && frente) o += mitad(q.cadera, q.rodilla, 10, 6.5, izq ? -1 : 1, mc(lejos));
    if (m('cuadriceps') || m('isquios') || m('aductores') || m('abductores')) o += capsula(q.cadera, q.rodilla, 10, 6.5, 'none', tr(lejos));
    return o;
  };
  const brazo = (q, lejos) => {
    let o = capsula(q.codo, q.mano, 4.6, 3.5, m('antebrazo') ? mc(lejos) : base(lejos), tr(lejos));
    o += capsula(q.hombro, q.codo, 6.6, 4.8, base(lejos), tr(lejos));
    const flex = ladoDe(q.hombro, q.codo, q.mano);
    if (m('biceps')) o += frente ? capsula(q.hombro, q.codo, 4.4, 3.2, mc(lejos)) : mitad(q.hombro, q.codo, 6.6, 4.8, flex, mc(lejos));
    if (m('triceps') && !frente) o += mitad(q.hombro, q.codo, 6.6, 4.8, -flex, mc(lejos));
    if (m('biceps') || m('triceps')) o += capsula(q.hombro, q.codo, 6.6, 4.8, 'none', tr(lejos));
    if (m('hombro')) o += circulo(q.hombro, 7.4, mc(lejos), tr(lejos).trim());
    o += circulo(q.mano, 4.3, base(lejos), tr(lejos).trim());
    return o;
  };
  // p.mv anima valores de los materiales: { '0.ang': 30 } cambia "ang" del material 0 en esta posición.
  const conMv = (x, i) => { if (!p.mv) return x; const o = { ...x }; for (const [k, v] of Object.entries(p.mv)) { const [j, q] = k.split('.'); if (+j === i) o[q] = v; } return o; };
  const mat = (capa) => (ej.mat || []).map((x, i) => material(conMv(x, i), s, capa, C, frente)).join('');
  const grado = (s.ac * 180) / Math.PI;
  const cab = `<ellipse cx="${f(s.cabeza[0])}" cy="${f(s.cabeza[1])}" rx="9.6" ry="11.2" transform="rotate(${f(grado)} ${f(s.cabeza[0])} ${f(s.cabeza[1])})" fill="${C.cerca}"${tr()}/>`;
  const troncoSvg = tronco(s, frente, curva, m('tronco') ? C.musc : C.cerca, '')
    + ['pecho', 'abdomen', 'espalda', 'lumbar'].filter(m).map((z) => zonaTronco(s, frente, curva, z, C.musc)).join('')
    + tronco(s, frente, curva, 'none', tr());
  const gluteo = m('gluteo') && !frente ? capsula(s.cadera, [s.cadera[0] - 3 * Math.cos(rad(s.tr)), s.cadera[1] - 3 * Math.sin(rad(s.tr))], 10.5, 10.5, C.musc, tr()) : '';
  const lineaSuelo = suelo && !ej.sinSuelo ? linea([6, SUELO + 1.5], [ANCHO - 6, SUELO + 1.5], 3, C.suelo) : '';

  // Estilo ilustración: pelo y pantalón corto.
  const fwd = frente ? null : (() => { const v = [Math.cos(s.ac), Math.sin(s.ac)]; const giro = s.supino ? -1 : 1; return [v[0] * giro, v[1] * giro]; })();
  const pelo = () => {
    if (!C.pelo) return '';
    const up = [Math.sin(s.ac), -Math.cos(s.ac)];
    const fw = fwd || [Math.cos(s.ac), Math.sin(s.ac)];
    const pt = (c, rx, ry, t) => [c[0] + fw[0] * rx * Math.cos(t) + up[0] * ry * Math.sin(t), c[1] + fw[1] * rx * Math.cos(t) + up[1] * ry * Math.sin(t)];
    const c = s.cabeza; const r = (g) => (g * Math.PI) / 180;
    const [g1, g2] = frente ? [15, 165] : [62, 235];
    const ci = frente ? [c[0] - up[0] * 3, c[1] - up[1] * 3] : [c[0] + fw[0] * 3 - up[0] * 2.6, c[1] + fw[1] * 3 - up[1] * 2.6];
    const ext = []; const int = [];
    for (let g = g1; g <= g2; g += 8) { ext.push(pt(c, 10.3, 11.9, r(g))); int.push(pt(ci, frente ? 9.6 : 9.4, frente ? 10.6 : 10.6, r(g))); }
    const d = 'M' + ext.map(P).join('L') + 'L' + int.reverse().map(P).join('L') + 'Z';
    return `<path d="${d}" fill="${C.pelo}" stroke="${C.borde}" stroke-width="1" stroke-linejoin="round"/>`;
  };
  const corto = (q, lejos) => {
    if (!C.pantalon) return '';
    const fin = [q.cadera[0] + (q.rodilla[0] - q.cadera[0]) * 0.34, q.cadera[1] + (q.rodilla[1] - q.cadera[1]) * 0.34];
    return capsula(q.cadera, fin, 10.6, 9.4, lejos ? C.pantalonLejos : C.pantalon, tr(lejos));
  };
  const cintura = () => {
    if (!C.pantalon) return '';
    const ax = [Math.sin(rad(s.tr)), -Math.cos(rad(s.tr))];
    const arriba = [s.cadera[0] + ax[0] * 8, s.cadera[1] + ax[1] * 8];
    if (frente) { const pr = [Math.cos(rad(s.tr)), Math.sin(rad(s.tr))]; return capsula([s.cadera[0] - pr[0] * 6, s.cadera[1] - pr[1] * 6], [s.cadera[0] + pr[0] * 6, s.cadera[1] + pr[1] * 6], 12, 12, C.pantalon, tr()); }
    return capsula(s.cadera, arriba, 11, 10.5, C.pantalon, tr());
  };

  if (frente) {
    const detras = p.brazosDetras;
    return [
      lineaSuelo, mat('fondo'), mat('medio'),
      detras ? brazo(s.N, false) + brazo(s.F, false) : '',
      pierna(s.N, false, true), pierna(s.F, false, false),
      capsula(s.hombro, s.cuello, 5, 4.6, C.cerca, tr()),
      cab, pelo(), troncoSvg, cintura(), corto(s.N, false), corto(s.F, false),
      detras ? '' : brazo(s.N, false) + brazo(s.F, false),
      mat('frente'),
    ].join('');
  }
  return [
    lineaSuelo, mat('fondo'),
    pierna(s.F, true), corto(s.F, true), brazo(s.F, true), mat('medio'),
    capsula(s.hombro, s.cuello, 4.6, 4.2, C.cerca, tr()),
    cab, pelo(), troncoSvg, cintura(), C.pantalon ? '' : gluteo,
    pierna(s.N, false), corto(s.N, false), brazo(s.N, false),
    mat('frente'),
  ].join('');
}

export const svgEjercicio = (ej, ms, op) => svgPose(ej, poseEn(ej, ms), op);
