'use client';
import { useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase } from '@/lib/supabase';

export default function Perfil() {
  const { user, perfil, recargar, cargando, error } = useSesion();
  const [f, setF] = useState(null);
  const [entrenadores, setEntrenadores] = useState([]);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!perfil) return;
    setF({ nombre: perfil.nombre || '', peso_kg: perfil.peso_kg ?? '', altura_cm: perfil.altura_cm ?? '', grasa_pct: perfil.grasa_pct ?? '',
      fecha_nacimiento: perfil.fecha_nacimiento || '', objetivo: perfil.objetivo || '', rol: perfil.rol, entrenador_id: perfil.entrenador_id || '' });
    supabase.from('profiles').select('id, nombre').eq('rol', 'entrenador').then(({ data }) => setEntrenadores(data || []));
  }, [perfil]);

  if (!f) return (
    <Pantalla titulo="Mis datos" volver="/" perfil={perfil}>
      <div className={error ? 'error' : 'tarjeta peq'}>{error ? `No se pudo cargar tu perfil: ${error}` : cargando ? 'Cargando…' : 'No se encontró tu perfil.'}</div>
    </Pantalla>
  );
  const num = (x) => (x === '' ? null : Number(x));
  const guardar = async (e) => {
    e.preventDefault();
    const { error: e2 } = await supabase.from('profiles').update({ ...f, peso_kg: num(f.peso_kg), altura_cm: num(f.altura_cm), grasa_pct: num(f.grasa_pct),
      fecha_nacimiento: f.fecha_nacimiento || null, entrenador_id: f.entrenador_id || null }).eq('id', user.id);
    if (e2) return alert('No se pudo guardar: ' + e2.message);
    setOk(true); recargar();
  };
  const campo = (k, t, tipo = 'text') => <label>{t}<input type={tipo} inputMode={tipo === 'number' ? 'decimal' : undefined} step="any" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setOk(false); }} /></label>;

  return (
    <Pantalla titulo="Mis datos" volver="/" perfil={perfil}>
      <form className="tarjeta" onSubmit={guardar}>
        {campo('nombre', 'Nombre')}
        <div className="rejilla">
          {campo('peso_kg', 'Peso (kg)', 'number')}
          {campo('altura_cm', 'Altura (cm)', 'number')}
          {campo('grasa_pct', '% graso', 'number')}
        </div>
        {campo('fecha_nacimiento', 'Fecha de nacimiento', 'date')}
        <label>Objetivo<select value={f.objetivo} onChange={(e) => setF({ ...f, objetivo: e.target.value })}>
          <option value="">Elige uno</option><option>Fuerza e hipertrofia</option><option>Rendimiento en resistencia</option>
          <option>Pérdida de grasa</option><option>Salud y movilidad</option><option>Readaptación de lesión</option></select></label>
        <label>Mi entrenador<select value={f.entrenador_id} onChange={(e) => setF({ ...f, entrenador_id: e.target.value })}>
          <option value="">Sin entrenador</option>{entrenadores.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>
        <label>Tipo de cuenta<select value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value })}>
          <option value="usuario">Usuario</option><option value="entrenador">Entrenador</option></select></label>
        <button className="btn">{ok ? 'Guardado ✓' : 'Guardar'}</button>
      </form>
      <p className="peq">Si eres entrenador y también entrenas, elige "Entrenador" y ponte a ti mismo como entrenador: así puedes crearte tus propias rutinas.</p>
    </Pantalla>
  );
}
