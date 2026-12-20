'use client';
import { useEffect, useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import Marca from '@/components/Marca';
import PanelProgreso from '@/components/PanelProgreso';
import { TablaZonas } from '@/components/Zonas';
import { Silueta, Somatocarta } from '@/components/CuerpoSVG';
import { Barras } from '@/components/Graficas';
import { calcular } from '@/lib/antropometria';
import { TEST, CAT, principalDe } from '@/lib/tests';
import { nivelDe } from '@/lib/testsRef';
import { zonasDe, datosPulso, edadDe, NOMBRE_METODO } from '@/lib/zonas';
import { analizarLesion } from '@/lib/analisisLesion';
import { objetivoDia, sumar, COLOR_MACRO, NOMBRE_MACRO } from '@/lib/nutricion';
import { objetivoDeDieta } from '@/lib/dieta';
import { imc } from '@/lib/datos';

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const fechaCorta = (f) => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
const r1 = (x) => (x == null ? '—' : String(Math.round(x * 10) / 10).replace('.', ','));
const r0 = (x) => Math.round(Number(x) || 0);

export const APARTADOS = [
  ['datos', 'Datos personales'], ['antropo', 'Antropometría'], ['tests', 'Tests de valoración'], ['progreso', 'Progreso y cargas'],
  ['cardio', 'Zonas de cardio'], ['lesiones', 'Lesiones'], ['nutricion', 'Nutrición'], ['notas', 'Notas del entrenador'],
];

export default function Informe({ usuario, autor, ver, notas }) {
  const [d, setD] = useState(null);

  useEffect(() => {
    if (!usuario?.id) return;
    const hace = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return iso(x); };
    Promise.all([
      supabase.from('tests_resultados').select('*').eq('usuario_id', usuario.id).order('fecha'),
      supabase.from('lesiones').select('*').eq('usuario_id', usuario.id).eq('activa', true),
      supabase.from('comidas').select('*').eq('usuario_id', usuario.id).gte('fecha', hace(6)).lte('fecha', hoyISO()),
      supabase.from('sesiones').select('id, fecha, tipo, titulo, duracion_min, rpe, completada').eq('usuario_id', usuario.id).gte('fecha', hace(6)).lte('fecha', hoyISO()),
      supabase.from('dietas').select('nombre, plan').eq('usuario_id', usuario.id).order('creado', { ascending: false }).limit(1),
    ]).then(([t, l, c, s, di]) => setD({ tests: t.data || [], lesiones: l.data || [], comidas: c.data || [], ses: s.data || [], dieta: di.data?.[0] || null }));
  }, [usuario?.id]);

  if (!d) return <div className="tarjeta peq">Preparando el informe…</div>;
  const u = usuario;
  const antro = d.tests.filter((t) => t.test.startsWith('antropo_'));
  const ultA = antro[antro.length - 1];
  const res = ultA ? calcular(ultA.datos, u) : null;
  const puntos = antro.filter((h) => h.test === 'antropo_isak').map((h) => ({ ...calcular(h.datos, u).soma, etiqueta: fechaCorta(h.fecha) })).filter((p) => p.x != null);
  const tests = d.tests.filter((t) => TEST[t.test]);
  const porTest = {}; tests.forEach((t) => (porTest[t.test] ||= []).push(t));
  const zonas = zonasDe(u); const pulso = datosPulso(u);
  const edad = edadDe(u.fecha_nacimiento);
  const peso = ultA?.datos?.peso || u.peso_kg; const talla = ultA?.datos?.talla || u.altura_cm;

  // Nutrición (últimos 7 días)
  const dias = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); return iso(x); });
  const grasaU = res?.grasa ? Math.round(res.grasa * 10) / 10 : null;
  const objDe = (f) => (u.nutricion?.usar_dieta !== false && objetivoDeDieta(d.dieta?.plan, f)) || objetivoDia(u, d.ses.filter((s) => s.fecha === f), grasaU);
  const conDatos = dias.filter((f) => d.comidas.some((c) => c.fecha === f));
  const media = conDatos.length ? ['kcal', 'prot', 'carb', 'grasa'].reduce((o, k) => ({ ...o, [k]: conDatos.reduce((a, f) => a + sumar(d.comidas.filter((c) => c.fecha === f))[k], 0) / conDatos.length }), {}) : null;
  const objHoy = objDe(hoyISO());
  const barras = dias.map((f) => { const t = sumar(d.comidas.filter((c) => c.fecha === f)); return { x: new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }).replace('.', ''), titulo: f, partes: ['prot', 'carb', 'grasa'].map((k) => ({ nombre: NOMBRE_MACRO[k], color: COLOR_MACRO[k], v: Math.round(t[k] * (k === 'grasa' ? 9 : 4)) })) }; });

  const Sec = ({ id, titulo, children }) => (ver[id] ? <section className="inf-sec"><h2 className="inf-h2">{titulo}</h2>{children}</section> : null);

  const cabecera = (
    <div className="inf-cab">
      <img src="/atlas-figura.png" alt="" width={30} height={30} />
      <Marca tam={15} claro={false} />
      <span className="inf-cab-txt">Informe de seguimiento · {u.nombre || 'Cliente'} · {fechaCorta(hoyISO())}</span>
    </div>
  );

  return (
    <table className="informe">
      <thead><tr><td>{cabecera}</td></tr></thead>
      <tbody><tr><td><div className="inf-cuerpo">
      <div className="inf-portada">
        <span>Informe de seguimiento</span>
        <h1>{u.nombre || 'Cliente'}</h1>
        <span>{fechaCorta(hoyISO())}{autor && autor.id !== u.id ? ` · Entrenador: ${autor.nombre}` : ''}</span>
      </div>

      <Sec id="datos" titulo="Datos personales">
        <div className="inf-datos">
          <div><span>Edad</span><b>{edad ?? '—'}{edad ? ' años' : ''}</b></div>
          <div><span>Sexo</span><b>{u.sexo ? u.sexo.charAt(0).toUpperCase() + u.sexo.slice(1) : '—'}</b></div>
          <div><span>Peso</span><b>{peso ? `${String(peso).replace('.', ',')} kg` : '—'}</b></div>
          <div><span>Altura</span><b>{talla ? `${talla} cm` : '—'}</b></div>
          <div><span>IMC</span><b>{imc(Number(peso), Number(talla))?.replace('.', ',') || '—'}</b></div>
          <div className="ancho"><span>Objetivos</span><b>{(u.objetivos || []).join(', ') || u.objetivo || '—'}</b></div>
        </div>
      </Sec>

      <Sec id="antropo" titulo="Antropometría">
        {!ultA ? <p className="peq">Sin valoraciones todavía.</p> : <>
          <div className={`inf-antro ${puntos.length ? "" : "sin-soma"}`}>
            <div className="inf-silueta"><Silueta d={ultA.datos} perfil={u} meso={res.soma.meso} grasa={res.grasa} alto={300} /></div>
            <div className="inf-antro-datos">
              <span className="peq">Última valoración: {fechaCorta(ultA.fecha)} · {ultA.test === 'antropo_isak' ? 'Laboratorio (ISAK)' : 'En casa (cinta y báscula)'}</span>
              {res.soma.clase && <div><span>Somatotipo</span><b>{res.soma.clase.nombre} · {r1(res.soma.endo)}-{r1(res.soma.meso)}-{r1(res.soma.ecto)}</b></div>}
              {res.grasa != null && <div><span>% graso ({res.metodoGrasa})</span><b>{r1(res.grasa)} % · {res.grasaNivel}</b></div>}
              {res.masaMuscular != null && <div><span>Masa muscular (Lee)</span><b>{r1(res.masaMuscular)} kg</b></div>}
              {res.indices.map((x) => <div key={x.label}><span>{x.label}</span><b>{String(x.valor).replace('.', ',')} {x.unidad}</b></div>)}
            </div>
            {puntos.length > 0 && <div className="inf-soma"><Somatocarta puntos={puntos} alto={240} /></div>}
          </div>
          {antro.length > 1 && (
            <table className="inf-tabla"><thead><tr><th>Fecha</th><th>Peso</th><th>% graso</th><th>Cintura</th><th>Somatotipo</th></tr></thead>
              <tbody>{antro.map((a) => { const c = calcular(a.datos, u); return <tr key={a.id}><td>{fechaCorta(a.fecha)}</td><td>{r1(a.datos.peso)} kg</td><td>{c.grasa != null ? `${r1(c.grasa)} %` : '—'}</td><td>{a.datos.cintura ? `${r1(a.datos.cintura)} cm` : '—'}</td><td>{c.soma.clase ? `${r1(c.soma.endo)}-${r1(c.soma.meso)}-${r1(c.soma.ecto)}` : '—'}</td></tr>; })}</tbody></table>
          )}
        </>}
      </Sec>

      <Sec id="tests" titulo="Tests de valoración">
        {!Object.keys(porTest).length ? <p className="peq">Sin tests registrados.</p> : (
          <table className="inf-tabla"><thead><tr><th>Test</th><th>Fecha</th><th>Resultado</th><th>Nivel</th><th>Cambio</th></tr></thead>
            <tbody>{Object.entries(porTest).map(([id, l]) => {
              const ult = l[l.length - 1]; const ant = l[l.length - 2]; const pu = principalDe(ult); const pa = ant && principalDe(ant);
              const n = nivelDe(id, ult.datos, u); const dif = pu && pa ? Number(pu.valor) - Number(pa.valor) : null;
              return <tr key={id}><td><b>{TEST[id].nombre}</b><br /><span className="peq">{CAT[TEST[id].cat]?.nombre}</span></td><td>{fechaCorta(ult.fecha)}</td><td>{pu ? `${String(pu.valor).replace('.', ',')} ${pu.unidad || ''}` : '—'}</td>
                <td>{n && n.color !== '#9CA3AF' ? <span className="nivel" style={{ borderColor: n.color, color: n.color }}>{n.txt || n.nombre || n.label}</span> : '—'}</td>
                <td>{dif == null ? '—' : `${dif > 0 ? '+' : ''}${r1(dif)} desde ${fechaCorta(ant.fecha)}`}</td></tr>;
            })}</tbody></table>
        )}
      </Sec>

      <Sec id="progreso" titulo="Progreso y cargas (últimas 12 semanas)">
        <PanelProgreso usuario={u} informe />
      </Sec>

      <Sec id="cardio" titulo="Zonas de frecuencia cardiaca">
        {zonas ? <><p className="peq">FC máxima {pulso.max} ppm ({pulso.medida ? 'medida' : 'estimada'}){pulso.reposo ? ` · FC de reposo ${pulso.reposo} ppm` : ''} · Método: {NOMBRE_METODO[pulso.metodo]}{pulso.vt1 ? ` · VT1 ${pulso.vt1} · VT2 ${pulso.vt2}` : ''}</p><TablaZonas zonas={zonas} compacta /></> : <p className="peq">Falta la fecha de nacimiento o la FC máxima.</p>}
      </Sec>

      <Sec id="lesiones" titulo="Lesiones activas">
        {!d.lesiones.length ? <p className="peq">Sin lesiones activas.</p> : d.lesiones.map((l) => {
          const a = analizarLesion(l).entrenador;
          return (
            <div key={l.id} className="inf-lesion">
              <b>{l.zona}{l.diagnostico ? ` · ${l.diagnostico}` : ''}</b>
              <span className="peq">Fase {String(l.fase).toLowerCase()} · dolor {l.dolor}/10{l.restricciones?.length ? ` · ${l.restricciones.join(', ').toLowerCase()}` : ''}</span>
              <p>{a.resumen}</p>
              <p><b>Método:</b> {a.metodo}</p>
              <div className="inf-2col"><div><b>Puede hacer</b><ul>{a.puede.slice(0, 5).map((x) => <li key={x}>{x}</li>)}</ul></div><div><b>Evitar</b><ul>{a.evitar.slice(0, 5).map((x) => <li key={x}>{x}</li>)}</ul></div></div>
              <p><b>Criterios para avanzar:</b> {a.criterios.join(' · ')}</p>
            </div>
          );
        })}
      </Sec>

      <Sec id="nutricion" titulo="Nutrición (últimos 7 días)">
        {objHoy && <div className="inf-datos">
          <div><span>Objetivo diario{u.nutricion?.usar_dieta !== false && d.dieta ? ' (nutricionista)' : ''}</span><b>{objHoy.kcal} kcal</b></div>
          <div><span>Proteína</span><b>{objHoy.prot} g</b></div><div><span>Hidratos</span><b>{objHoy.carb} g</b></div><div><span>Grasa</span><b>{objHoy.grasa} g</b></div>
        </div>}
        {media ? <>
          <p>Media de {conDatos.length} {conDatos.length === 1 ? 'día registrado' : 'días registrados'}: <b>{r0(media.kcal)} kcal</b> · {r0(media.prot)} g de proteína · {r0(media.carb)} g de hidratos · {r0(media.grasa)} g de grasa{objHoy ? ` (${Math.round((media.kcal / objHoy.kcal) * 100)} % del objetivo de calorías y ${Math.round((media.prot / objHoy.prot) * 100)} % del de proteína)` : ''}.</p>
          <Barras datos={barras} unidad="kcal" alto={150} leyenda={['prot', 'carb', 'grasa'].map((k) => ({ nombre: NOMBRE_MACRO[k], color: COLOR_MACRO[k] }))} />
        </> : <p className="peq">No hay comidas registradas en los últimos 7 días.</p>}
        {d.dieta && <p className="peq">Pauta del nutricionista: {d.dieta.nombre}{d.dieta.plan?.recetas ? ` (${d.dieta.plan.recetas.length} recetas)` : ''}.</p>}
      </Sec>

      {ver.notas && notas?.trim() && <section className="inf-sec"><h2 className="inf-h2">Notas del entrenador</h2><p style={{ whiteSpace: 'pre-line' }}>{notas}</p></section>}

      <footer className="inf-pie">ATLAS Pulse · Informe generado el {fechaCorta(hoyISO())}. Valores orientativos: no sustituyen la valoración de un profesional sanitario.</footer>
      </div></td></tr></tbody>
    </table>
  );
}
