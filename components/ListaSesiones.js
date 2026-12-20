'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, hoyISO } from '@/lib/supabase';
import { COLOR_TIPO } from '@/lib/colores';

const VACIO = {
  fuerza: 'Todavía no tienes sesiones de fuerza asignadas. Tu entrenador las crea desde el creador de rutinas.',
  movilidad: 'Todavía no tienes sesiones de movilidad asignadas. Tu entrenador las crea desde el creador de rutinas.',
};

// Próximas y últimas sesiones de un tipo (fuerza o movilidad).
export default function ListaSesiones({ user, tipo }) {
  const [prox, setProx] = useState([]);
  const [hechas, setHechas] = useState([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('sesiones').select('*').eq('usuario_id', user.id).eq('tipo', tipo).gte('fecha', hoyISO()).order('fecha').limit(20).then(({ data }) => setProx(data || []));
    supabase.from('sesiones').select('*').eq('usuario_id', user.id).eq('tipo', tipo).lt('fecha', hoyISO()).order('fecha', { ascending: false }).limit(10).then(({ data }) => setHechas(data || []));
  }, [user, tipo]);

  const Fila = ({ s }) => (
    <Link href={`/sesion/${s.id}`} className="item">
      <span className="marca" style={{ background: COLOR_TIPO[s.tipo] }} />
      <span style={{ flex: 1 }}>
        <span className="peq" style={{ display: 'block' }}>{new Date(s.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}{s.hora ? ` · ${s.hora.slice(0, 5)}` : ''}</span>
        <strong>{s.titulo}</strong>
      </span>
      <span>{s.completada ? '✓' : '›'}</span>
    </Link>
  );

  return (
    <>
      <h2>Próximas sesiones</h2>
      {prox.length === 0 && <div className="tarjeta peq">{VACIO[tipo]}</div>}
      {prox.map((s) => <Fila key={s.id} s={s} />)}
      {hechas.length > 0 && <h2>Últimas sesiones</h2>}
      {hechas.map((s) => <Fila key={s.id} s={s} />)}
    </>
  );
}
