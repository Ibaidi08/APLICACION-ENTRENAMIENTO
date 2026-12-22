// Lectura de actividades de reloj (Garmin y otros): .FIT, .TCX, .GPX o el .zip
// que da Garmin Connect con "Exportar original". Todo se procesa en el
// navegador: el archivo no se sube a ningún servidor.

const T = new TextDecoder();
const num = (x) => (x == null || x === '' || Number.isNaN(Number(x)) ? null : Number(x));

// ---------- ZIP (solo lo justo para sacar el archivo de la actividad) ----------
async function descomprimir(datos, metodo) {
  if (metodo === 0) return datos;
  if (metodo !== 8 || typeof DecompressionStream === 'undefined') throw new Error('No se puede abrir este .zip. Descomprímelo y sube el archivo .fit de dentro.');
  const s = new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

async function sacarDeZip(buf) {
  const u = new Uint8Array(buf); const v = new DataView(buf);
  let fin = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { fin = i; break; }
  if (fin < 0) throw new Error('El .zip parece dañado.');
  const n = v.getUint16(fin + 10, true); let p = v.getUint32(fin + 16, true);
  const entradas = [];
  for (let k = 0; k < n && v.getUint32(p, true) === 0x02014b50; k++) {
    const metodo = v.getUint16(p + 10, true), comp = v.getUint32(p + 20, true);
    const ln = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    entradas.push({ nombre: T.decode(u.subarray(p + 46, p + 46 + ln)), metodo, comp, local });
    p += 46 + ln + le + lc;
  }
  const orden = ['.fit', '.tcx', '.gpx'];
  const e = orden.map((x) => entradas.find((y) => y.nombre.toLowerCase().endsWith(x))).find(Boolean);
  if (!e) throw new Error('Dentro del .zip no hay ningún archivo .fit, .tcx ni .gpx.');
  const ini = e.local + 30 + v.getUint16(e.local + 26, true) + v.getUint16(e.local + 28, true);
  const datos = await descomprimir(u.slice(ini, ini + e.comp), e.metodo);
  return { nombre: e.nombre, buf: datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength) };
}

// ---------- Deporte ----------
function deporteDe(sport = '', sub = '') {
  const s = String(sport).toLowerCase(), b = String(sub).toLowerCase();
  if (b.includes('elliptical')) return 'Elíptica';
  if (b.includes('rowing') || s.includes('row')) return 'Remo';
  if (b.includes('cycling') || b.includes('spin') || s.includes('cycl') || s.includes('bik') || s === 'biking') return 'Bici';
  if (s.includes('run')) return 'Correr';
  if (s.includes('swim')) return 'Nadar';
  if (s.includes('walk') || s.includes('hik')) return 'Caminar';
  return 'Otro';
}
const LUGAR = { treadmill: 'en cinta', indoorcycling: 'en rodillo', trail: 'por montaña', virtualactivity: 'virtual', lapswimming: 'en piscina', openwater: 'en aguas abiertas' };

// ---------- FIT ----------
async function leerFit(buf) {
  const { Decoder, Stream } = await import('@garmin/fitsdk');
  const dec = new Decoder(Stream.fromArrayBuffer(buf));
  if (!dec.isFIT()) throw new Error('El archivo no es un .fit válido.');
  const { messages: m, errors } = dec.read({ convertDateTimesToDates: true, expandComponents: true, mergeHeartRates: true });
  const recs = m.recordMesgs || [];
  if (!recs.length && errors?.length) throw new Error('No se ha podido leer el .fit.');
  const ses = (m.sessionMesgs || [])[0] || {};
  const inicio = ses.startTime || recs[0]?.timestamp;
  const t0 = new Date(inicio).getTime();
  const muestras = recs.filter((r) => r.timestamp).map((r) => ({
    t: (new Date(r.timestamp).getTime() - t0) / 1000,
    fc: num(r.heartRate), d: num(r.distance),
    v: num(r.enhancedSpeed ?? r.speed), a: num(r.enhancedAltitude ?? r.altitude),
    p: num(r.power), c: num(r.cadence),
  }));
  return {
    deporte: deporteDe(ses.sport, ses.subSport), sub: String(ses.subSport || '').toLowerCase(),
    inicio: new Date(inicio),
    duracion_s: num(ses.totalTimerTime) ?? num(ses.totalElapsedTime),
    distancia_m: num(ses.totalDistance), fc_media: num(ses.avgHeartRate), fc_max: num(ses.maxHeartRate),
    calorias: num(ses.totalCalories), desnivel_m: num(ses.totalAscent), muestras,
  };
}

// ---------- TCX / GPX (XML sencillo, leído con expresiones) ----------
const etiqueta = (xml, tag) => { const r = xml.match(new RegExp(`<(?:\\w+:)?${tag}[^>]*>([\\s\\S]*?)</(?:\\w+:)?${tag}>`)); return r ? r[1].trim() : null; };
const bloques = (xml, tag) => xml.match(new RegExp(`<(?:\\w+:)?${tag}[\\s>][\\s\\S]*?</(?:\\w+:)?${tag}>`, 'g')) || [];

function leerTcx(xml) {
  const act = xml.match(/<Activity[^>]*Sport="([^"]*)"/i);
  const pts = bloques(xml, 'Trackpoint').map((p) => ({
    time: etiqueta(p, 'Time'), fc: num(etiqueta(etiqueta(p, 'HeartRateBpm') || '', 'Value')),
    d: num(etiqueta(p, 'DistanceMeters')), a: num(etiqueta(p, 'AltitudeMeters')), v: num(etiqueta(p, 'Speed')),
  })).filter((p) => p.time);
  if (!pts.length) throw new Error('El .tcx no tiene puntos de la actividad.');
  const vueltas = bloques(xml, 'Lap');
  const suma = (tag) => vueltas.reduce((a, l) => a + (num(etiqueta(l, tag)) || 0), 0);
  const t0 = new Date(pts[0].time).getTime();
  return {
    deporte: deporteDe(act?.[1]), inicio: new Date(t0),
    duracion_s: suma('TotalTimeSeconds') || null, distancia_m: suma('DistanceMeters') || null,
    calorias: suma('Calories') || null,
    muestras: pts.map((p) => ({ t: (new Date(p.time).getTime() - t0) / 1000, fc: p.fc, d: p.d, v: p.v, a: p.a })),
  };
}

const haversine = (a, b) => {
  const R = 6371000, r = Math.PI / 180;
  const dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

function leerGpx(xml) {
  const tipo = etiqueta(bloques(xml, 'trk')[0] || '', 'type');
  const pts = bloques(xml, 'trkpt').map((p) => {
    const lat = p.match(/lat="([^"]+)"/), lon = p.match(/lon="([^"]+)"/);
    return { lat: num(lat?.[1]), lon: num(lon?.[1]), time: etiqueta(p, 'time'), a: num(etiqueta(p, 'ele')), fc: num(etiqueta(p, 'hr')) };
  }).filter((p) => p.time);
  if (!pts.length) throw new Error('El .gpx no tiene puntos con hora.');
  const t0 = new Date(pts[0].time).getTime();
  let d = 0;
  const muestras = pts.map((p, i) => {
    if (i && p.lat != null && pts[i - 1].lat != null) d += haversine(pts[i - 1], p);
    return { t: (new Date(p.time).getTime() - t0) / 1000, fc: p.fc, d, a: p.a, v: null };
  });
  return { deporte: deporteDe(tipo || etiqueta(xml, 'name') || ''), inicio: new Date(t0), distancia_m: d || null, muestras };
}

// ---------- Entrada ----------
export async function leerActividad(file) {
  let nombre = file.name || '';
  let buf = await file.arrayBuffer();
  let u = new Uint8Array(buf);
  if (u[0] === 0x50 && u[1] === 0x4b) {
    ({ nombre, buf } = await sacarDeZip(buf));
    u = new Uint8Array(buf);
  }
  const esFit = u.length > 12 && T.decode(u.subarray(8, 12)) === '.FIT';
  let a;
  if (esFit) a = await leerFit(buf);
  else {
    const xml = T.decode(u);
    if (/<TrainingCenterDatabase/i.test(xml)) a = leerTcx(xml);
    else if (/<gpx[\s>]/i.test(xml)) a = leerGpx(xml);
    else throw new Error(`"${nombre}" no es un archivo de actividad (.fit, .tcx o .gpx).`);
  }
  return completar(a);
}

// Rellena lo que falte a partir de las muestras.
function completar(a) {
  const m = a.muestras.filter((x) => x.t >= 0).sort((x, y) => x.t - y.t);
  const fcs = m.map((x) => x.fc).filter((x) => x > 0);
  const ult = m[m.length - 1] || { t: 0 };
  // Tiempo en movimiento: sin contar huecos de más de 30 s (pausas).
  let mov = 0;
  for (let i = 1; i < m.length; i++) { const dt = m[i].t - m[i - 1].t; if (dt > 0 && dt <= 30) mov += dt; }
  const dist = a.distancia_m ?? [...m].reverse().find((x) => x.d != null)?.d ?? null;
  let sube = 0;
  for (let i = 1; i < m.length; i++) { const da = (m[i].a ?? m[i - 1].a) - (m[i - 1].a ?? m[i].a); if (da > 0) sube += da; }
  const ps = m.map((x) => x.p).filter((x) => x != null);
  const cs = m.map((x) => x.c).filter((x) => x > 0);
  const media = (l) => (l.length ? Math.round(l.reduce((x, y) => x + y, 0) / l.length) : null);
  return {
    ...a, muestras: m,
    p_media: ps.some((x) => x > 0) ? media(ps) : null, p_max: ps.length ? Math.max(...ps) || null : null,
    cad_media: media(cs),
    duracion_s: a.duracion_s || mov || ult.t,
    distancia_m: dist && dist > 0 ? dist : null,
    fc_media: a.fc_media || (fcs.length ? Math.round(fcs.reduce((x, y) => x + y, 0) / fcs.length) : null),
    fc_max: a.fc_max || (fcs.length ? Math.max(...fcs) : null),
    desnivel_m: a.desnivel_m ?? (m.some((x) => x.a != null) ? Math.round(sube) : null),
    tituloLugar: LUGAR[(a.sub || '').replace(/_/g, '')] || '',
  };
}

// ---------- Análisis con las zonas del usuario ----------
// Minutos en cada zona [z1..z5] contando el tiempo real entre muestras (sin pausas).
export function minutosEnZonas(muestras, zonas, hueco = 30) {
  const s = [0, 0, 0, 0, 0];
  if (!zonas) return null;
  for (let i = 1; i < muestras.length; i++) {
    const dt = muestras[i].t - muestras[i - 1].t, fc = muestras[i].fc;
    if (!(dt > 0 && dt <= hueco) || !(fc > 0)) continue;
    let z = zonas.findIndex((x) => fc <= x.max);
    if (z < 0) z = 4;
    s[z] += dt;
  }
  return s.some((x) => x) ? s.map((x) => Math.round((x / 60) * 10) / 10) : null;
}

// Serie compacta para guardar y dibujar: medias cada `paso` segundos (como mucho ~600 puntos).
export function serieDe(muestras, duracion) {
  const paso = Math.max((duracion || 0) < 600 ? 1 : 5, Math.ceil((duracion || muestras[muestras.length - 1]?.t || 0) / 600));
  const g = new Map();
  muestras.forEach((x) => {
    const k = Math.floor(x.t / paso);
    if (!g.has(k)) g.set(k, { fc: [], a: [], v: [], p: [], c: [], d: null });
    const b = g.get(k);
    if (x.fc > 0) b.fc.push(x.fc);
    if (x.a != null) b.a.push(x.a);
    if (x.v != null) b.v.push(x.v);
    if (x.d != null) b.d = x.d;
    if (x.p != null) b.p.push(x.p);
    if (x.c != null) b.c.push(x.c);
  });
  const med = (l) => (l.length ? l.reduce((p, q) => p + q, 0) / l.length : null);
  const ks = [...g.keys()].sort((p, q) => p - q);
  const out = { paso, t: [], fc: [], d: [], a: [], v: [], p: [], c: [] };
  ks.forEach((k) => {
    const b = g.get(k);
    out.t.push(k * paso);
    out.fc.push(b.fc.length ? Math.round(med(b.fc)) : null);
    out.d.push(b.d != null ? Math.round(b.d) : null);
    out.a.push(b.a.length ? Math.round(med(b.a) * 10) / 10 : null);
    out.v.push(b.v.length ? Math.round(med(b.v) * 100) / 100 : null);
    out.p.push(b.p.length ? Math.round(med(b.p)) : null);
    out.c.push(b.c.length ? Math.round(med(b.c)) : null);
  });
  if (out.d.some((x) => x != null && x > 0)) delete out.v; // el ritmo se saca de la distancia
  ['fc', 'd', 'a', 'v', 'p', 'c'].forEach((c) => { if (out[c] && out[c].every((x) => x == null || x === 0)) delete out[c]; });
  return out;
}

const fechaLocal = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const horaLocal = (d) => d.toTimeString().slice(0, 5);

// Fila lista para guardar en "sesiones".
export function sesionDeActividad(a, zonas, usuario_id) {
  const mz = minutosEnZonas(a.muestras, zonas);
  return {
    base: {
      usuario_id, tipo: 'cardio', completada: true,
      fecha: fechaLocal(a.inicio), hora: horaLocal(a.inicio),
      titulo: [a.deporte === 'Otro' ? 'Cardio' : a.deporte, a.tituloLugar].filter(Boolean).join(' '),
      deporte: a.deporte,
      duracion_min: a.duracion_s ? Math.max(1, Math.round(a.duracion_s / 60)) : null,
      distancia_km: a.distancia_m ? Math.round(a.distancia_m / 10) / 100 : null,
      fc_media: a.fc_media ? Math.round(a.fc_media) : null,
      min_zonas: mz,
    },
    extra: {
      fc_max: a.fc_max ? Math.round(a.fc_max) : null,
      desnivel_m: a.desnivel_m != null ? Math.round(a.desnivel_m) : null,
      calorias: a.calorias ? Math.round(a.calorias) : null,
      origen: 'archivo',
      externo_id: a.inicio.toISOString(),
      serie: { ...serieDe(a.muestras, a.duracion_s), p_media: a.p_media, p_max: a.p_max, cad_media: a.cad_media },
    },
  };
}

// Vuelve a calcular los minutos por zona desde la serie guardada (p. ej. tras cambiar las zonas).
export const minutosDesdeSerie = (serie, zonas) =>
  serie?.fc ? minutosEnZonas(serie.t.map((t, k) => ({ t, fc: serie.fc[k] })), zonas, Math.max(30, (serie.paso || 5) * 2)) : null;
