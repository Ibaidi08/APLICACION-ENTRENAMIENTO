'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import { Linea, Barras } from '@/components/Graficas';
import { COLOR_TIPO } from '@/lib/colores';
import { ZONAS_FC, zonasSesion } from '@/lib/zonas';
import { TEST, principalDe } from '@/lib/tests';
import { calcular } from '@/lib/antropometria';

const SEMANAS = 12;
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const lunesDe = (f) => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const etiquetaSemana = (l) => new Date(l + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
// 1RM estimado (Epley con RIR)
const e1rm = (s) => (s.kg && s.reps ? s.kg * (1 + (Number(s.reps) + Number(s.rir || 0)) / 30) : 0);

export default function PanelProgreso({ usuario , informe = false }) {
  const [ses, setSes] = useState([]);
  const [well, setWell] = useState([]);
  const [tests, setTests] = useState([]);
  const [ejSel, setEjSel] = useState('');
  const [testSel, setTestSel] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!usuario?.id) return;
    const desde = new Date(); desde.setDate(desde.getDate() - SEMANAS * 7 - 28);
    setCargando(true);
    Promise.all([
      supabase.from('sesiones').select('*, sesion_ejercicios(nombre, series_hechas(*))').eq('usuario_id', usuario.id).gte('fecha', iso(desde)).lte('fecha', hoyISO()).order('fecha'),
      supabase.from('wellness').select('*').eq('usuario_id', usuario.id).gte('fecha', iso(desde)).order('fecha'),
      supabase.from('tests_resultados').select('*').eq('usuario_id', usuario.id).order('fecha'),
    ]).then(([s, w, t]) => { setSes(s.data || []); setWell(w.data || []); setTests(t.data || []); setCargando(false); });
  }, [usuario?.id]);

  const semanas = useMemo(() => {
    const l = lunesDe(hoyISO()); const out = [];
    for (let i = SEMANAS - 1; i >= 0; i--) { const d = new Date(l + 'T12:00'); d.setDate(d.getDate() - i * 7); out.push(iso(d)); }
    return out;
  }, []);
  const hechas = ses.filter((s) => s.completada);

  // Fuerza
  const porEjercicio = useMemo(() => {
    const m = {};
    hechas.forEach((s) => (s.sesion_ejercicios || []).forEach((e) => {
      const mejor = Math.max(0, ...(e.series_hechas || []).filter((x) => x.hecha !== false).map(e1rm));
      if (mejor > 0) (m[e.nombre] ||= []).push({ x: s.fecha, y: Math.round(mejor) });
    }));
    Object.values(m).forEach((a) => a.sort((x, y) => x.x.localeCompare(y.x)));
    return m;
  }, [ses]);
  const ejercicios = Object.keys(porEjercicio).sort((a, b) => porEjercicio[b].length - porEjercicio[a].length);
  const ej = ejSel || ejercicios[0];
  const volumen = semanas.map((l) => ({ x: etiquetaSemana(l), titulo: `Semana del ${etiquetaSemana(l)}`, partes: [{ v: hechas.filter((s) => lunesDe(s.fecha) === l).reduce((a, s) => a + (s.sesion_ejercicios || []).reduce((b, e) => b + (e.series_hechas || []).filter((x) => x.hecha).reduce((c, x) => c + (Number(x.kg) || 0) * (Number(x.reps) || 0), 0), 0), 0), color: '#0F766E', nombre: 'Volumen' }] }));

  // Carga sRPE
  const tipos = ['fuerza', 'cardio', 'movilidad'];
  const carga = semanas.map((l) => ({ x: etiquetaSemana(l), titulo: `Semana del ${etiquetaSemana(l)}`, partes: tipos.map((t) => ({ nombre: t.charAt(0).toUpperCase() + t.slice(1), color: COLOR_TIPO[t], v: hechas.filter((s) => s.tipo === t && lunesDe(s.fecha) === l).reduce((a, s) => a + (s.rpe || 0) * (s.duracion_min || 0), 0) })) }));
  const hoy = new Date(hoyISO() + 'T12:00');
  const enDias = (n) => hechas.filter((s) => (hoy - new Date(s.fecha + 'T12:00')) / 86400000 < n).reduce((a, s) => a + (s.rpe || 0) * (s.duracion_min || 0), 0);
  const aguda = enDias(7); const cronica = enDias(28) / 4;
  // Sin al menos 3 semanas de historial el ratio sale inflado (la crónica aún no es real).
  const primera = hechas.filter((s) => s.rpe && s.duracion_min).reduce((m, s) => (s.fecha < m ? s.fecha : m), '9999');
  const historial = primera === '9999' ? 0 : (hoy - new Date(primera + 'T12:00')) / 86400000;
  const acwr = cronica > 0 && historial >= 21 ? aguda / cronica : null;
  const acwrTxt = acwr == null ? (historial > 0 ? `Faltan datos: llevas ${Math.floor(historial / 7)} de 3–4 semanas con RPE` : 'Faltan datos (4 semanas con RPE)') : acwr < 0.8 ? 'Carga baja: puedes subir' : acwr <= 1.3 ? 'Zona óptima' : acwr <= 1.5 ? 'Precaución: subida rápida' : 'Riesgo alto: baja la carga';
  const acwrColor = acwr == null ? '#9CA3AF' : acwr < 0.8 ? '#60A5FA' : acwr <= 1.3 ? '#22C55E' : acwr <= 1.5 ? '#F59E0B' : '#EF4444';

  // Cumplimiento
  const ult4 = ses.filter((s) => (hoy - new Date(s.fecha + 'T12:00')) / 86400000 < 28);
  const cumpl = ult4.length ? Math.round((ult4.filter((s) => s.completada).length / ult4.length) * 100) : null;

  // Cardio
  const cardio = semanas.map((l) => {
    const m = hechas.filter((s) => s.tipo === 'cardio' && lunesDe(s.fecha) === l).reduce((acc, s) => zonasSesion(s).map((v, i) => acc[i] + v), [0, 0, 0, 0, 0]);
    return { x: etiquetaSemana(l), titulo: `Semana del ${etiquetaSemana(l)}`, partes: ZONAS_FC.map((z, i) => ({ v: m[i], color: z.color, nombre: `Z${z.z}` })) };
  });

  // Wellness, peso, tests
  const wellLinea = well.map((w) => ({ x: w.fecha, y: (w.fatiga || 0) + (w.sueno || 0) + (w.dolor || 0) + (w.estres || 0) + (w.animo || 0) }));
  const antro = tests.filter((t) => t.test.startsWith('antropo_'));
  const pesoLinea = antro.filter((t) => t.datos?.peso).map((t) => ({ x: t.fecha, y: Number(t.datos.peso) }));
  const grasaLinea = antro.map((t) => ({ x: t.fecha, y: calcular(t.datos, usuario).grasa })).filter((p) => p.y != null).map((p) => ({ ...p, y: Math.round(p.y * 10) / 10 }));
  const testsHechos = [...new Set(tests.map((t) => t.test).filter((id) => TEST[id]))];
  const tSel = testSel || testsHechos[0];
  const testLinea = tests.filter((t) => t.test === tSel).map((t) => { const p = principalDe(t); return p ? { x: t.fecha, y: Number(p.valor), unidad: p.unidad } : null; }).filter(Boolean);

  if (cargando) return <div className="tarjeta peq">Cargando…</div>;
  return (
    <>
      <section className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
        <div className="dato"><span className="peq">Sesiones hechas (4 semanas)</span><b>{ult4.filter((s) => s.completada).length}</b></div>
        <div className="dato"><span className="peq">Cumplimiento (4 semanas)</span><b>{cumpl == null ? '—' : `${cumpl} %`}</b></div>
        <div className="dato"><span className="peq">Carga esta semana (sRPE)</span><b>{Math.round(aguda)} UA</b></div>
        <div className="dato" style={{ borderLeft: `5px solid ${acwrColor}` }}><span className="peq">Ratio agudo:crónico</span><b>{acwr == null ? '—' : acwr.toFixed(2).replace('.', ',')}</b><span className="peq">{acwrTxt}</span></div>
      </section>

      <div className="graf-rejilla">
        <section className="tarjeta">
          <div className="fila entre" style={{ flexWrap: 'wrap', gap: 8 }}><h2>Fuerza · 1RM estimado{informe && ej ? ` · ${ej}` : ''}</h2>
            {!informe && ejercicios.length > 0 && <select aria-label="Ejercicio" value={ej} onChange={(e) => setEjSel(e.target.value)} style={{ maxWidth: 240 }}>{ejercicios.map((x) => <option key={x}>{x}</option>)}</select>}</div>
          {ej ? <Linea datos={porEjercicio[ej]} unidad="kg" /> : <div className="graf-vacio">Aparece cuando registres series con kg y repeticiones</div>}
          <span className="peq">Mejor serie de cada sesión: kg × (1 + (reps + RIR) / 30).</span>
        </section>
        {informe && ejercicios.slice(1, 3).map((x) => (
          <section key={x} className="tarjeta"><h2>Fuerza · 1RM estimado · {x}</h2><Linea datos={porEjercicio[x]} unidad="kg" /></section>
        ))}
        <section className="tarjeta">
          <h2>Volumen semanal (kg × reps)</h2>
          <Barras datos={volumen} unidad="kg" />
        </section>
        <section className="tarjeta">
          <h2>Carga semanal (RPE × minutos)</h2>
          <Barras datos={carga} unidad="UA" leyenda={tipos.map((t) => ({ nombre: t.charAt(0).toUpperCase() + t.slice(1), color: COLOR_TIPO[t] }))} />
          <span className="peq">Ratio agudo:crónico = carga de los últimos 7 días / media semanal de los últimos 28. Óptimo entre 0,8 y 1,3.</span>
        </section>
        <section className="tarjeta">
          <h2>Cardio por zonas (minutos)</h2>
          <Barras datos={cardio} unidad="min" leyenda={ZONAS_FC.map((z) => ({ nombre: `Z${z.z} ${z.nombre}`, color: z.color }))} />
        </section>
        <section className="tarjeta">
          <h2>Wellness diario (5–25)</h2>
          <Linea datos={wellLinea} unidad="/25" banda={[18, 25]} />
          <span className="peq">La franja indica un buen estado (≥ 18). Varios días por debajo de 15: revisar carga, sueño y estrés.</span>
        </section>
        <section className="tarjeta">
          <h2>Peso corporal</h2>
          <Linea datos={pesoLinea} unidad="kg" />
          <span className="peq">Sale de las valoraciones de Mi cuerpo.</span>
        </section>
        {grasaLinea.length > 0 && <section className="tarjeta">
          <h2>% graso</h2>
          <Linea datos={grasaLinea} unidad="%" color="#B45309" />
          <span className="peq">Estimado en cada valoración de Mi cuerpo.</span>
        </section>}
        {!informe && <section className="tarjeta">
          <div className="fila entre" style={{ flexWrap: 'wrap', gap: 8 }}><h2>Tests</h2>
            {testsHechos.length > 0 && <select aria-label="Test" value={tSel} onChange={(e) => setTestSel(e.target.value)} style={{ maxWidth: 260 }}>{testsHechos.map((id) => <option key={id} value={id}>{TEST[id].nombre}</option>)}</select>}</div>
          {tSel ? <Linea datos={testLinea} unidad={testLinea[0]?.unidad || ''} color="#7C3AED" /> : <div className="graf-vacio">Aparece cuando registres tests</div>}
        </section>}
      </div>
    </>
  );
}
