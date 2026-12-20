'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { imc } from '@/lib/datos';
import Recomendaciones from '@/components/Recomendaciones';
import HeroProgreso from '@/components/HeroProgreso';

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
  const hoy = semana.filter((s) => s.fecha === hoyISO());
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Pantalla titulo={`Hola, ${perfil?.nombre || ''}`} subtitulo={fecha} perfil={perfil}>
      <HeroProgreso usuario={perfil} semana={semana} />

      <section className="rejilla">
        <div className="dato"><span className="peq">Peso</span><b>{perfil?.peso_kg ? `${perfil.peso_kg} kg` : '—'}</b></div>
        <div className="dato"><span className="peq">Altura</span><b>{perfil?.altura_cm ? `${perfil.altura_cm} cm` : '—'}</b></div>
        <div className="dato"><span className="peq">IMC</span><b>{imc(perfil?.peso_kg, perfil?.altura_cm) || '—'}</b></div>
      </section>
      {!perfil?.peso_kg && <Link href="/perfil" className="aviso">Completa tus datos (peso, altura, objetivo) →</Link>}

      {well ? (
        <Link href="/wellness" className="item entre">
          <span><strong>Wellness de hoy</strong> · {well.fatiga + well.sueno + well.dolor + well.estres + well.animo}/25 ✓</span>
          <span style={{ color: 'var(--turq-txt)', fontWeight: 600 }}>Editar</span>
        </Link>
      ) : (
        <Link href="/wellness" className="tarjeta wellness-cta">
          <span style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: 16 }}>¿Cómo estás hoy?</strong>
            <span className="peq">Rellena tu wellness: menos de un minuto. Tu entrenador lo usa para ajustar la sesión.</span>
          </span>
          <span className="btn" style={{ width: 'auto', padding: '10px 16px', fontSize: 14 }}>Rellenar</span>
        </Link>
      )}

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

    </Pantalla>
  );
}
