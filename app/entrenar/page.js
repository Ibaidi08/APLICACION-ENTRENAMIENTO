'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { COLOR_TIPO } from '@/lib/colores';

export default function Entrenar() {
  const { user, perfil } = useSesion();
  const [prox, setProx] = useState([]);
  const [hechas, setHechas] = useState([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('sesiones').select('*').eq('usuario_id', user.id).gte('fecha', hoyISO()).order('fecha').limit(20).then(({ data }) => setProx(data || []));
    supabase.from('sesiones').select('*').eq('usuario_id', user.id).lt('fecha', hoyISO()).order('fecha', { ascending: false }).limit(10).then(({ data }) => setHechas(data || []));
  }, [user]);

  const Fila = ({ s }) => (
    <Link href={`/sesion/${s.id}`} className="item">
      <span className="marca" style={{ background: COLOR_TIPO[s.tipo] }} />
      <span style={{ flex: 1 }}>
        <span className="peq" style={{ display: 'block' }}>{new Date(s.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })} · {s.tipo}</span>
        <strong>{s.titulo}</strong>
      </span>
      <span>{s.completada ? '✓' : '›'}</span>
    </Link>
  );

  return (
    <Pantalla titulo="Entrenar" perfil={perfil}>
      <h2>Próximas sesiones</h2>
      {prox.length === 0 && <div className="tarjeta peq">Todavía no tienes sesiones asignadas. Tu entrenador las crea desde el creador de rutinas.</div>}
      {prox.map((s) => <Fila key={s.id} s={s} />)}
      <h2>Últimas sesiones</h2>
      {hechas.map((s) => <Fila key={s.id} s={s} />)}
    </Pantalla>
  );
}
