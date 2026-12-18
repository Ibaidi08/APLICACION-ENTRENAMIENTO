'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { COLOR_TIPO } from '@/lib/colores';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import FichaEjercicio from '@/components/FichaEjercicio';
import { TiraBloques } from '@/components/Zonas';
import { resumenBloques } from '@/lib/zonas';

const may = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export default function Calendario() {
  const { user, perfil } = useSesion();
  const hoy = new Date();
  const [mes, setMes] = useState({ y: hoy.getFullYear(), m: hoy.getMonth() });
  const [sel, setSel] = useState(hoyISO());
  const [ses, setSes] = useState([]);
  const [ejs, setEjs] = useState({});
  const [ficha, setFicha] = useState(null);

  useEffect(() => {
    if (!user) return;
    const fin = new Date(mes.y, mes.m + 1, 0).getDate();
    supabase.from('sesiones').select('*').eq('usuario_id', user.id)
      .gte('fecha', iso(mes.y, mes.m, 1)).lte('fecha', iso(mes.y, mes.m, fin)).order('hora')
      .then(({ data }) => setSes(data || []));
  }, [user, mes]);

  const primero = (new Date(mes.y, mes.m, 1).getDay() + 6) % 7;
  const dias = new Date(mes.y, mes.m + 1, 0).getDate();
  const celdas = [...Array(primero).fill(null), ...Array.from({ length: dias }, (_, i) => i + 1)];
  const delDia = ses.filter((s) => s.fecha === sel);
  const idsDia = delDia.map((s) => s.id).join(',');

  useEffect(() => {
    if (!idsDia) return setEjs({});
    supabase.from('sesion_ejercicios').select('*, ejercicios(*)').in('sesion_id', idsDia.split(',').map(Number)).order('orden')
      .then(({ data }) => {
        const g = {};
        (data || []).forEach((e) => { (g[e.sesion_id] = g[e.sesion_id] || []).push(e); });
        setEjs(g);
      });
  }, [idsDia]);
  const totalMin = delDia.reduce((a, s) => a + (s.duracion_min || 0), 0);
  const nombreMes = new Date(mes.y, mes.m, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const mover = (n) => setMes(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });

  return (
    <Pantalla titulo="Calendario" perfil={perfil}>
      <section className="tarjeta">
        <div className="fila entre">
          <button className="icono-btn" aria-label="Mes anterior" onClick={() => mover(-1)}>‹</button>
          <strong>{may(nombreMes.replace(' de ', ' '))}</strong>
          <button className="icono-btn" aria-label="Mes siguiente" onClick={() => mover(1)}>›</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 4, textAlign: 'center' }}>
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <span key={d} className="peq" style={{ fontWeight: 600 }}>{d}</span>)}
          {celdas.map((d, i) => {
            if (!d) return <span key={i} />;
            const f = iso(mes.y, mes.m, d);
            const tipos = [...new Set(ses.filter((s) => s.fecha === f).map((s) => s.tipo))];
            const on = f === sel;
            return (
              <button key={i} onClick={() => setSel(f)} aria-label={`Día ${d}`} style={{
                minHeight: 44, border: 'none', borderRadius: 10, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
                background: on ? '#111' : f === hoyISO() ? 'var(--turq-claro)' : 'transparent', color: on ? '#fff' : 'var(--texto)', fontWeight: on ? 700 : 400,
              }}>
                {d}
                <span style={{ display: 'flex', gap: 2, height: 6 }}>
                  {tipos.map((t) => <span key={t} style={{ width: 6, height: 6, borderRadius: 3, background: COLOR_TIPO[t] }} />)}
                </span>
              </button>
            );
          })}
        </div>
        <div className="chips peq">
          {Object.entries(COLOR_TIPO).map(([t, c]) => (
            <span key={t} className="fila" style={{ gap: 4, textTransform: 'capitalize' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: c }} />{t}</span>
          ))}
        </div>
      </section>
      <section className="tarjeta dia-panel">
        <div>
          <div className="sub" style={{ textTransform: 'capitalize' }}>{sel === hoyISO() ? 'Hoy' : new Date(sel + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long' })}</div>
          <h2 className="dia-titulo">{new Date(sel + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</h2>
          {delDia.length > 0 && (
            <div className="peq">{delDia.length} {delDia.length === 1 ? 'sesión' : 'sesiones'}{totalMin ? ` · ${totalMin} min en total` : ''} · {(() => { const n = delDia.filter((s) => s.completada).length; return n === 1 ? '1 hecha' : `${n} hechas`; })()}</div>
          )}
        </div>
        {delDia.length === 0 && <div className="dia-libre">Día libre. Descansa, camina o haz algo de movilidad suave.</div>}
        {delDia.map((s) => (
          <article key={s.id} className="dia-sesion" style={{ borderLeftColor: COLOR_TIPO[s.tipo] }}>
            <div className="fila entre" style={{ alignItems: 'flex-start' }}>
              <div>
                <div className="peq" style={{ fontWeight: 600, color: 'var(--texto2)' }}>
                  {s.hora ? s.hora.slice(0, 5) : 'Sin hora'} · {may(s.tipo)}{s.duracion_min ? ` · ${s.duracion_min} min` : ''}
                </div>
                <h3 style={{ fontSize: 20, marginTop: 2 }}>{s.titulo}</h3>
              </div>
              {s.completada && <span className="dia-hecha">✓ Hecha</span>}
            </div>
            {s.notas && <p className="peq" style={{ margin: 0 }}>{s.notas}</p>}
            {s.bloques?.length > 0 && <><TiraBloques bloques={s.bloques} alto={44} /><span className="peq">{resumenBloques(s.bloques)}</span></>}
            {(ejs[s.id] || []).length > 0 && (
              <ol className="dia-ejs">
                {ejs[s.id].map((e) => (
                  <li key={e.id}>
                    {e.ejercicios
                      ? <button type="button" className="ej-mini" onClick={() => setFicha(e.ejercicios)}><span style={{ width: 52, flex: 'none', borderRadius: 8, overflow: 'hidden' }}><ImagenEjercicio ejercicio={e.ejercicios} alto={36} animar={false} /></span><strong>{e.nombre}</strong></button>
                      : <strong>{e.nombre}</strong>}
                    <span className="peq">{e.series} × {e.reps}{e.intensidad ? ` · ${e.intensidad}` : ''}{e.descanso ? ` · descanso ${e.descanso}` : ''}</span>
                  </li>
                ))}
              </ol>
            )}
            <Link href={`/sesion/${s.id}`} className={s.completada ? 'btn sec' : 'btn'} style={{ marginTop: 4 }}>{s.completada ? 'Ver sesión' : 'Empezar sesión'}</Link>
          </article>
        ))}
      </section>
      <FichaEjercicio ejercicio={ficha} onCerrar={() => setFicha(null)} />
    </Pantalla>
  );
}
