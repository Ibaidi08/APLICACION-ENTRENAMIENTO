'use client';
import { use, useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase } from '@/lib/supabase';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import FichaEjercicio from '@/components/FichaEjercicio';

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
    await supabase.from('sesiones').update({ completada: true, rpe: s.rpe }).eq('id', id);
    location.href = '/';
  };

  if (!s) return null;
  const total = Object.keys(series).length;
  const hechas = Object.values(series).filter((x) => x.hecha).length;

  return (
    <Pantalla titulo={s.titulo} subtitulo={`${s.tipo.toUpperCase()} · ${new Date(s.fecha + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}`} volver="/entrenar" perfil={perfil}>
      <div className="fila">
        <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'var(--linea)' }}>
          <div style={{ width: `${total ? (hechas / total) * 100 : 0}%`, height: '100%', borderRadius: 4, background: 'var(--turq)' }} />
        </div>
        <span className="peq" style={{ fontWeight: 600 }}>{hechas}/{total} series</span>
      </div>
      {s.notas && <div className="aviso">{s.notas}</div>}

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
