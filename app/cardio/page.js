'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import NavEntreno from '@/components/NavEntreno';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { CampoFecha } from '@/components/CampoFecha';
import { TablaZonas, TiraBloques, RepartoZonas } from '@/components/Zonas';
import ImportarActividad from '@/components/ImportarActividad';
import { datosPulso, zonasDe, duracionBloques, resumenBloques, DEPORTES, ZONAS_FC, ritmo, zonasSesion, NOMBRE_METODO } from '@/lib/zonas';

function lunes(d = new Date()) {
  const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
const fechaCorta = (f) => new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const VACIO = () => ({ fecha: hoyISO(), deporte: 'Correr', duracion_min: '', distancia_km: '', fc_media: '', rpe: '', z: ['', '', '', '', ''] });

export default function Cardio() {
  const { user, perfil } = useSesion();
  const [semana, setSemana] = useState([]);
  const [prox, setProx] = useState([]);
  const [hist, setHist] = useState([]);
  const [f, setF] = useState(VACIO());
  const [abierto, setAbierto] = useState(false);
  const [msg, setMsg] = useState(null);

  const cargar = () => {
    const ini = lunes();
    const base = () => supabase.from('sesiones').select('*').eq('usuario_id', user.id).eq('tipo', 'cardio');
    base().gte('fecha', ini).lte('fecha', hoyISO()).eq('completada', true).then(({ data }) => setSemana(data || []));
    base().gte('fecha', hoyISO()).eq('completada', false).order('fecha').limit(6).then(({ data }) => setProx(data || []));
    base().eq('completada', true).order('fecha', { ascending: false }).limit(10).then(({ data }) => setHist(data || []));
  };
  useEffect(() => { if (user) cargar(); }, [user]);

  const p = datosPulso(perfil);
  const zonas = zonasDe(perfil);
  const minSemana = semana.reduce((acc, s) => zonasSesion(s).map((m, i) => acc[i] + m), [0, 0, 0, 0, 0]);
  const totalMin = semana.reduce((a, s) => a + (Number(s.duracion_min) || 0), 0);
  const totalKm = semana.reduce((a, s) => a + (Number(s.distancia_km) || 0), 0);

  const n = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
  const guardar = async (e) => {
    e.preventDefault();
    const z = f.z.map(n);
    const { error } = await supabase.from('sesiones').insert({
      usuario_id: user.id, fecha: f.fecha, tipo: 'cardio', titulo: f.deporte, deporte: f.deporte, completada: true,
      duracion_min: n(f.duracion_min), distancia_km: n(f.distancia_km), fc_media: n(f.fc_media), rpe: n(f.rpe),
      min_zonas: z.some((x) => x) ? z.map((x) => x || 0) : null,
    });
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    setMsg({ tipo: 'aviso', txt: 'Cardio apuntado.' }); setF(VACIO()); setAbierto(false); cargar();
  };
  const zonaDeFc = (fc) => zonas?.find((x) => fc >= x.min && fc <= x.max) || (zonas && fc > zonas[4].max ? zonas[4] : null);

  return (
    <Pantalla titulo="Entrenamiento" subtitulo="Cardio por zonas de frecuencia cardiaca" perfil={perfil}>
      <NavEntreno />
      <section className="hero" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="pulso-hero">
          <div><span>FC máxima</span><b>{p.max || '—'}</b><span>{p.max ? (p.medida ? 'medida' : 'estimada por edad') : 'falta tu fecha de nacimiento'}</span></div>
          <div><span>FC en reposo</span><b>{p.reposo || '—'}</b><span>{p.reposo ? 'ppm' : 'sin dato'}</span></div>
          <div><span>Cálculo</span><b style={{ fontSize: 18, paddingTop: 6 }}>{NOMBRE_METODO[p.metodo]}</b><span>{p.metodo === 'umbrales' ? `VT1 ${p.vt1} · VT2 ${p.vt2} ppm` : p.metodo === 'karvonen' ? 'FC de reserva' : 'pon tu FC en reposo'}</span></div>
        </div>
        {(!p.reposo || !p.medida) && <Link href="/perfil" className="enlace" style={{ color: 'var(--turq)' }}>Ajustar mis pulsaciones en Mis datos →</Link>}
      </section>

      <div className="cols">
        <section className="tarjeta" style={{ flex: '1 1 380px' }}>
          <h2>Tus zonas</h2>
          {zonas ? (
            <div className="zonas">
              {zonas.map((x) => (
                <div key={x.z} className="zona" style={{ '--zc': x.color, alignItems: 'flex-start' }}>
                  <span className="zona-z">Z{x.z}</span>
                  <span className="zona-txt"><strong>{x.nombre}</strong><span className="peq">{x.para}</span><span className="peq" style={{ marginTop: 2 }}>{x.habla} · RPE {x.rpe}</span></span>
                  <span className="zona-ppm"><b>{x.min}–{x.max}</b> ppm</span>
                </div>
              ))}
            </div>
          ) : <div className="aviso">Pon tu fecha de nacimiento (o tu FC máxima) en <Link href="/perfil">Mis datos</Link> para calcular tus zonas.</div>}
        </section>

        <div style={{ flex: '1 1 340px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="tarjeta">
            <div className="fila entre"><h2>Esta semana</h2><span className="peq">{semana.length} sesiones · {totalMin}′{totalKm ? ` · ${Math.round(totalKm * 10) / 10} km` : ''}</span></div>
            <RepartoZonas minutos={minSemana} />
          </section>

          <section className="tarjeta">
            <h2>Próximas sesiones de cardio</h2>
            {prox.length === 0 && <span className="peq">No tienes ninguna planificada.</span>}
            {prox.map((s) => (
              <Link key={s.id} href={`/sesion/${s.id}`} className="item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <span className="fila entre"><strong>{s.titulo}</strong><span className="peq">{fechaCorta(s.fecha)}{s.bloques?.length ? ` · ${duracionBloques(s.bloques)}′` : ''}</span></span>
                {s.bloques?.length > 0 && <><TiraBloques bloques={s.bloques} alto={40} /><span className="peq">{resumenBloques(s.bloques)}</span></>}
              </Link>
            ))}
          </section>

          {user && <ImportarActividad user={user} zonas={zonas} alGuardar={cargar} />}

          <section className="tarjeta">
            <div className="fila entre"><h2>Apuntar un cardio</h2>{!abierto && <button className="chip on" onClick={() => setAbierto(true)}>+ Añadir</button>}</div>
            {msg && <div className={msg.tipo}>{msg.txt}</div>}
            {abierto && (
              <form onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' }}>
                  <CampoFecha etiqueta="Fecha" value={f.fecha} onChange={(v) => setF({ ...f, fecha: v })} />
                  <label>Actividad<select value={f.deporte} onChange={(e) => setF({ ...f, deporte: e.target.value })}>{DEPORTES.map((d) => <option key={d}>{d}</option>)}</select></label>
                  <label>Duración (min)<input required inputMode="decimal" value={f.duracion_min} onChange={(e) => setF({ ...f, duracion_min: e.target.value })} /></label>
                  <label>Distancia (km)<input inputMode="decimal" value={f.distancia_km} onChange={(e) => setF({ ...f, distancia_km: e.target.value })} /></label>
                  <label>FC media (ppm)<input inputMode="decimal" value={f.fc_media} onChange={(e) => setF({ ...f, fc_media: e.target.value })} /></label>
                  <label>RPE (1–10)<input inputMode="decimal" value={f.rpe} onChange={(e) => setF({ ...f, rpe: e.target.value })} /></label>
                </div>
                {ritmo(n(f.duracion_min), n(f.distancia_km)) && <span className="peq">Ritmo medio: <b>{ritmo(n(f.duracion_min), n(f.distancia_km))}</b></span>}
                {zonaDeFc(n(f.fc_media)) && <span className="peq">Tu FC media cae en <b>Z{zonaDeFc(n(f.fc_media)).z} · {zonaDeFc(n(f.fc_media)).nombre}</b></span>}
                <span className="peq" style={{ fontWeight: 600 }}>Minutos en cada zona (opcional, los da el reloj)</span>
                <div className="rejilla" style={{ gridTemplateColumns: 'repeat(5,minmax(0,1fr))' }}>
                  {f.z.map((v, i) => (
                    <label key={i} style={{ borderTop: `4px solid ${ZONAS_FC[i].color}`, paddingTop: 4 }}>Z{i + 1}
                      <input inputMode="decimal" value={v} onChange={(e) => setF({ ...f, z: f.z.map((x, j) => (j === i ? e.target.value : x)) })} /></label>
                  ))}
                </div>
                <div className="fila" style={{ gap: 8 }}>
                  <button className="btn">Guardar</button>
                  <button type="button" className="btn sec" onClick={() => setAbierto(false)}>Cancelar</button>
                </div>
              </form>
            )}
            {hist.length > 0 && <strong style={{ fontSize: 14, marginTop: 6 }}>Últimos</strong>}
            {hist.map((s) => {
              const z = zonaDeFc(s.fc_media);
              return (
                <Link key={s.id} href={`/sesion/${s.id}`} className="fila entre" style={{ borderBottom: '1px solid var(--linea)', padding: '6px 0', gap: 8, color: 'inherit' }}>
                  <span><span className="peq">{fechaCorta(s.fecha)} · </span><strong>{s.titulo}</strong>{s.serie && <span className="peq"> · ⌁</span>}</span>
                  <span className="peq" style={{ textAlign: 'right' }}>
                    {[s.duracion_min && `${s.duracion_min}′`, s.distancia_km && `${s.distancia_km} km`, ritmo(s.duracion_min, s.distancia_km), s.fc_media && `${s.fc_media} ppm`].filter(Boolean).join(' · ')}
                    {z && <b style={{ color: '#111', marginLeft: 6, borderBottom: `3px solid ${z.color}` }}>Z{z.z}</b>}
                  </span>
                </Link>
              );
            })}
          </section>
        </div>
      </div>
    </Pantalla>
  );
}
