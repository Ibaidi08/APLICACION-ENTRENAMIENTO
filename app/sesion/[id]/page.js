'use client';
import GraficoActividad from '@/components/GraficoActividad';
import { Datos } from '@/components/ImportarActividad';
import { minutosDesdeSerie } from '@/lib/actividad';
import { use, useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase } from '@/lib/supabase';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import FichaEjercicio from '@/components/FichaEjercicio';
import { TiraBloques, RepartoZonas } from '@/components/Zonas';
import { zonasDe, ZONAS_FC, minutosPorZona, minutosBloque, textoBloque, ritmo, DEPORTES } from '@/lib/zonas';

// 1RM estimado (Epley con RIR): kg × (1 + (reps + rir) / 30)
const rm = (kg, reps, rir) => (kg && reps ? Math.round(kg * (1 + (Number(reps) + Number(rir || 0)) / 30)) : null);

export default function Sesion({ params }) {
  const { id } = use(params);
  const { user, perfil } = useSesion();
  const [s, setS] = useState(null);
  const [ejs, setEjs] = useState([]);
  const [series, setSeries] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [ficha, setFicha] = useState(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: ses } = await supabase.from('sesiones').select('*').eq('id', id).single();
      const { data: e } = await supabase.from('sesion_ejercicios').select('*, series_hechas(*), ejercicios(*)').eq('sesion_id', id).order('orden');
      setS(ses); setEjs(e || []);
      const m = {};
      (e || []).forEach((x) => {
        for (let n = 1; n <= x.series; n++) {
          const h = x.series_hechas.find((y) => y.n === n);
          m[`${x.id}-${n}`] = h || { sesion_ejercicio_id: x.id, n, kg: '', reps: '', rir: '', hecha: false };
        }
      });
      setSeries(m);
    })();
  }, [user, id]);

  const cambiar = (k, campo, v) => setSeries((m) => ({ ...m, [k]: { ...m[k], [campo]: v } }));
  const guardarSerie = async (k, extra = {}) => {
    const fila = { ...series[k], ...extra };
    setSeries((m) => ({ ...m, [k]: fila }));
    const { id: _i, ...datos } = fila;
    const limpio = { ...datos, kg: datos.kg === '' ? null : datos.kg, reps: datos.reps === '' ? null : datos.reps, rir: datos.rir === '' ? null : datos.rir };
    await supabase.from('series_hechas').upsert(limpio, { onConflict: 'sesion_ejercicio_id,n' });
  };
  const finalizar = async () => {
    setGuardando(true);
    const n = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
    const extra = s.tipo === 'cardio' ? {
      duracion_min: n(s.duracion_min), distancia_km: n(s.distancia_km), fc_media: n(s.fc_media), deporte: s.deporte || null,
      min_zonas: (s.min_zonas || []).some((x) => n(x)) ? s.min_zonas.map((x) => n(x) || 0) : null,
    } : {};
    await supabase.from('sesiones').update({ completada: true, rpe: s.rpe, ...extra }).eq('id', id);
    location.href = '/';
  };

  if (!s) return null;
  const total = Object.keys(series).length;
  const hechas = Object.values(series).filter((x) => x.hecha).length;

  return (
    <Pantalla titulo={s.titulo} subtitulo={`${s.tipo.toUpperCase()} · ${new Date(s.fecha + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}`} volver={s.tipo === 'cardio' ? '/cardio' : s.tipo === 'movilidad' ? '/movilidad' : '/entrenar'} perfil={perfil}>
      {total > 0 && <div className="fila">
        <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'var(--linea)' }}>
          <div style={{ width: `${total ? (hechas / total) * 100 : 0}%`, height: '100%', borderRadius: 4, background: 'var(--turq)' }} />
        </div>
        <span className="peq" style={{ fontWeight: 600 }}>{hechas}/{total} series</span>
      </div>}
      {s.notas && <div className="aviso">{s.notas}</div>}

      {s.tipo === 'cardio' && (() => {
        const zonas = zonasDe(perfil);
        const plan = minutosPorZona(s.bloques || []);
        const mz = s.min_zonas || ['', '', '', '', ''];
        const num = (x) => Number(String(x ?? '').replace(',', '.')) || 0;
        const fcZona = zonas && s.fc_media ? zonas.find((x) => num(s.fc_media) >= x.min && num(s.fc_media) <= x.max) : null;
        return (
          <>
            {(s.bloques || []).length > 0 && (
              <section className="tarjeta">
                <h2>Plan de la sesión</h2>
                <TiraBloques bloques={s.bloques} />
                {s.bloques.map((b, i) => {
                  const z = zonas?.[b.zona - 1]; const zr = zonas?.[(b.rec_zona || 1) - 1];
                  return (
                    <div key={i} className="zona" style={{ '--zc': ZONAS_FC[b.zona - 1].color }}>
                      <span className="zona-z">Z{b.zona}</span>
                      <span className="zona-txt"><strong>{textoBloque(b)}</strong>
                        <span className="peq">{z ? `${z.min}–${z.max} ppm` : ZONAS_FC[b.zona - 1].habla}{Number(b.rep) > 1 && Number(b.rec_min) && zr ? ` · recuperación ${zr.min}–${zr.max} ppm` : ''}</span></span>
                      <span className="zona-ppm"><b>{minutosBloque(b)}′</b></span>
                    </div>
                  );
                })}
                {!zonas && <span className="peq">Pon tu fecha de nacimiento o tu FC máxima en Mis datos para ver las pulsaciones de cada zona.</span>}
              </section>
            )}
            {s.serie?.t?.length > 0 && (
              <section className="tarjeta">
                <div className="fila entre" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <h2>Datos del reloj</h2>
                  {s.hora && <span className="peq">{String(s.hora).slice(0, 5)}</span>}
                </div>
                <Datos s={s} />
                <GraficoActividad serie={s.serie} zonas={zonas} />
                {s.min_zonas?.some((v) => num(v) > 0) && <RepartoZonas minutos={s.min_zonas.map(num)} />}
                {zonas && s.serie.fc && (
                  <button type="button" className="enlace peq" style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'var(--turq-txt)' }}
                    onClick={() => setS({ ...s, min_zonas: minutosDesdeSerie(s.serie, zonas) })}>
                    Recalcular los minutos con mis zonas actuales (luego pulsa Guardar cambios)
                  </button>
                )}
              </section>
            )}
            <section className="tarjeta">
              <h2>Cómo ha ido</h2>
              <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))' }}>
                <label>Actividad<select value={s.deporte || 'Correr'} onChange={(e) => setS({ ...s, deporte: e.target.value })}>{DEPORTES.map((d) => <option key={d}>{d}</option>)}</select></label>
                <label>Duración (min)<input inputMode="decimal" value={s.duracion_min ?? ''} onChange={(e) => setS({ ...s, duracion_min: e.target.value })} /></label>
                <label>Distancia (km)<input inputMode="decimal" value={s.distancia_km ?? ''} onChange={(e) => setS({ ...s, distancia_km: e.target.value })} /></label>
                <label>FC media (ppm)<input inputMode="decimal" value={s.fc_media ?? ''} onChange={(e) => setS({ ...s, fc_media: e.target.value })} /></label>
              </div>
              {ritmo(num(s.duracion_min), num(s.distancia_km)) && <span className="peq">Ritmo medio: <b>{ritmo(num(s.duracion_min), num(s.distancia_km))}</b></span>}
              {fcZona && <span className="peq">Tu FC media cae en <b>Z{fcZona.z} · {fcZona.nombre}</b></span>}
              <span className="peq" style={{ fontWeight: 600 }}>Minutos en cada zona (los da el reloj; en gris lo planificado)</span>
              <div className="rejilla" style={{ gridTemplateColumns: 'repeat(5,minmax(0,1fr))' }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <label key={i} style={{ borderTop: `4px solid ${ZONAS_FC[i].color}`, paddingTop: 4 }}>Z{i + 1}
                    <input inputMode="decimal" placeholder={plan[i] ? String(plan[i]) : ''} value={mz[i] ?? ''} onChange={(e) => setS({ ...s, min_zonas: [0, 1, 2, 3, 4].map((j) => (j === i ? e.target.value : mz[j] ?? '')) })} /></label>
                ))}
              </div>
            </section>
          </>
        );
      })()}

      {ejs.map((e, i) => {
        const mejor = Math.max(0, ...Array.from({ length: e.series }, (_, n) => series[`${e.id}-${n + 1}`]).filter(Boolean).map((x) => rm(x.kg, x.reps, x.rir) || 0));
        return (
          <section key={e.id} className="tarjeta">
            <div className="fila" style={{ alignItems: 'flex-start' }}>
              {e.ejercicios && (
                <button type="button" className="ej-mini" style={{ width: 96, flex: 'none' }} onClick={() => setFicha(e.ejercicios)} aria-label={`Ver ${e.nombre} en grande`}>
                  <span style={{ width: 96, borderRadius: 10, overflow: 'hidden' }}><ImagenEjercicio ejercicio={e.ejercicios} alto={64} /></span>
                </button>
              )}
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 17 }}>{i + 1}. {e.nombre}</strong>
                <div className="peq">{e.series} × {e.reps}{e.intensidad ? ` · ${e.intensidad}` : ''}{e.descanso ? ` · descanso ${e.descanso}` : ''}</div>
                {e.ejercicios && <button type="button" className="enlace peq" onClick={() => setFicha(e.ejercicios)}>Ver la técnica en grande</button>}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '32px repeat(3,minmax(0,1fr)) 44px', gap: 6 }} className="peq">
              <span>Serie</span><span>Kg</span><span>Reps</span><span>RIR</span><span>Hecha</span>
            </div>
            {Array.from({ length: e.series }, (_, n) => {
              const k = `${e.id}-${n + 1}`; const x = series[k]; if (!x) return null;
              return (
                <div key={k} style={{ display: 'grid', gridTemplateColumns: '32px repeat(3,minmax(0,1fr)) 44px', gap: 6, alignItems: 'center' }}>
                  <strong>{n + 1}</strong>
                  {['kg', 'reps', 'rir'].map((c) => (
                    <input key={c} inputMode="decimal" aria-label={`${c} serie ${n + 1}`} value={x[c] ?? ''} onChange={(ev) => cambiar(k, c, ev.target.value)} onBlur={() => guardarSerie(k)} />
                  ))}
                  <button className={`check ${x.hecha ? 'on' : ''}`} aria-label={`Marcar serie ${n + 1}`} onClick={() => guardarSerie(k, { hecha: !x.hecha })}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={x.hecha ? '#0A0A0A' : '#9CA3AF'} strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
                  </button>
                </div>
              );
            })}
            {mejor > 0 && <span className="peq">1RM estimado hoy: <b style={{ color: 'var(--texto)' }}>{mejor} kg</b></span>}
          </section>
        );
      })}

      <section className="tarjeta">
        <strong>¿Cómo de dura ha sido la sesión? (RPE 1–10)</strong>
        <div className="opciones">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button key={n} className={`op ${s.rpe === n ? 'on' : ''}`} onClick={() => setS({ ...s, rpe: n })}>{n}</button>
          ))}
        </div>
        {s.rpe && s.duracion_min && <span className="peq">Carga de la sesión (sRPE): <b>{s.rpe * s.duracion_min} UA</b></span>}
      </section>
      <button className="btn" onClick={finalizar} disabled={guardando}>{s.completada ? 'Guardar cambios' : 'Finalizar y validar sesión'}</button>
      <FichaEjercicio ejercicio={ficha} onCerrar={() => setFicha(null)} />
    </Pantalla>
  );
}
