'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { imc } from '@/lib/datos';
import Recomendaciones from '@/components/Recomendaciones';

function lunes(d = new Date()) {
  const x = new Date(d); const dia = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dia);
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function Inicio() {
  const { user, perfil, cargando } = useSesion();
  const [semana, setSemana] = useState([]);
  const [well, setWell] = useState(null);
  const [lesiones, setLesiones] = useState([]);

  useEffect(() => {
    if (!user) return;
    const ini = lunes(); const fin = new Date(ini); fin.setDate(fin.getDate() + 6);
    supabase.from('sesiones').select('*').eq('usuario_id', user.id).gte('fecha', ini).lte('fecha', fin.toISOString().slice(0, 10)).order('fecha')
      .then(({ data }) => setSemana(data || []));
    supabase.from('lesiones').select('*').eq('usuario_id', user.id).eq('activa', true).then(({ data }) => setLesiones(data || []));
    supabase.from('wellness').select('*').eq('usuario_id', user.id).eq('fecha', hoyISO()).maybeSingle().then(({ data }) => setWell(data));
  }, [user]);

  if (cargando) return null;
  const hechas = semana.filter((s) => s.completada).length;
  const pct = semana.length ? Math.round((hechas / semana.length) * 100) : 0;
  const hoy = semana.filter((s) => s.fecha === hoyISO());
  const C = 2 * Math.PI * 42;
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Pantalla titulo={`Hola, ${perfil?.nombre || ''}`} subtitulo={fecha} perfil={perfil}>
      <section className="hero fila" style={{ gap: 16 }}>
        <svg width="92" height="92" viewBox="0 0 100 100" role="img" aria-label={`Cumplimiento semanal ${pct} por ciento`}>
          <circle cx="50" cy="50" r="42" fill="none" stroke="#262626" strokeWidth="10" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="#2DD4BF" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${(C * pct) / 100} ${C}`} transform="rotate(-90 50 50)" />
          <text x="50" y="57" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{pct}%</text>
        </svg>
        <div>
          <div className="sub">Cumplimiento semanal</div>
          <div style={{ fontFamily: 'Space Grotesk', fontSize: 20, fontWeight: 600 }}>{hechas} de {semana.length} sesiones</div>
        </div>
      </section>

      <section className="rejilla">
        <div className="dato"><span className="peq">Peso</span><b>{perfil?.peso_kg ? `${perfil.peso_kg} kg` : '—'}</b></div>
        <div className="dato"><span className="peq">Altura</span><b>{perfil?.altura_cm ? `${perfil.altura_cm} cm` : '—'}</b></div>
        <div className="dato"><span className="peq">IMC</span><b>{imc(perfil?.peso_kg, perfil?.altura_cm) || '—'}</b></div>
      </section>
      {!perfil?.peso_kg && <Link href="/perfil" className="aviso">Completa tus datos (peso, altura, objetivo) →</Link>}

      <h2>Hoy</h2>
      {hoy.length === 0 && <div className="tarjeta peq">No tienes sesiones para hoy.</div>}
      {hoy.map((s) => (
        <Link key={s.id} href={`/sesion/${s.id}`} className="item" style={{ border: '2px solid var(--turq)' }}>
          <span className="marca" />
          <span style={{ flex: 1 }}>
            <span className="peq" style={{ display: 'block', color: 'var(--turq-txt)', fontWeight: 600 }}>{s.tipo.toUpperCase()}{s.hora ? ` · ${s.hora.slice(0, 5)}` : ''}</span>
            <strong>{s.titulo}</strong>
          </span>
          <span>{s.completada ? '✓' : '›'}</span>
        </Link>
      ))}

      {lesiones.map((l) => (
        <Link key={l.id} href="/lesiones" className="tarjeta" style={{ color: 'var(--texto)' }}><Recomendaciones lesion={l} /></Link>
      ))}

      <Link href="/wellness" className="item entre">
        <span><strong>Wellness de hoy</strong> · {well ? `${well.fatiga + well.sueno + well.dolor + well.estres + well.animo}/25` : 'pendiente'}</span>
        <span style={{ color: 'var(--turq-txt)', fontWeight: 600 }}>{well ? 'Editar' : 'Rellenar'}</span>
      </Link>
    </Pantalla>
  );
}
