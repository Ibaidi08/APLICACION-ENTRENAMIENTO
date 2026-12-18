'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { COLOR_TIPO } from '@/lib/colores';

const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export default function Calendario() {
  const { user, perfil } = useSesion();
  const hoy = new Date();
  const [mes, setMes] = useState({ y: hoy.getFullYear(), m: hoy.getMonth() });
  const [sel, setSel] = useState(hoyISO());
  const [ses, setSes] = useState([]);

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
  const nombreMes = new Date(mes.y, mes.m, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const mover = (n) => setMes(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });

  return (
    <Pantalla titulo="Calendario" perfil={perfil}>
      <section className="tarjeta">
        <div className="fila entre">
          <button className="icono-btn" aria-label="Mes anterior" onClick={() => mover(-1)}>‹</button>
          <strong style={{ textTransform: 'capitalize' }}>{nombreMes}</strong>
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
      <h2>{new Date(sel + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
      {delDia.length === 0 && <div className="tarjeta peq">Día libre.</div>}
      {delDia.map((s) => (
        <Link key={s.id} href={`/sesion/${s.id}`} className="item">
          <span className="marca" style={{ background: COLOR_TIPO[s.tipo] }} />
          <span className="peq" style={{ width: 44 }}>{s.hora ? s.hora.slice(0, 5) : '—'}</span>
          <span style={{ flex: 1 }}><strong>{s.titulo}</strong><span className="peq" style={{ display: 'block' }}>{s.tipo}{s.duracion_min ? ` · ${s.duracion_min} min` : ''}</span></span>
          <span>{s.completada ? '✓' : '›'}</span>
        </Link>
      ))}
    </Pantalla>
  );
}
