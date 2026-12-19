'use client';
import { useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import NavDatos from '@/components/NavDatos';
import { useSesion } from '@/components/useSesion';
import { supabase } from '@/lib/supabase';
import { OBJETIVOS, imc } from '@/lib/datos';
import { datosPulso, zonasDe } from '@/lib/zonas';
import { TablaZonas } from '@/components/Zonas';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ANIO = new Date().getFullYear();

export default function Perfil() {
  const { user, perfil, recargar, cargando, error } = useSesion();
  const [f, setF] = useState(null);
  const [entrenadores, setEntrenadores] = useState([]);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!perfil) return;
    const [a, m, d] = (perfil.fecha_nacimiento || '--').split('-');
    setF({
      nombre: perfil.nombre || '', peso_kg: perfil.peso_kg ?? '', altura_cm: perfil.altura_cm ?? '', cintura_cm: perfil.cintura_cm ?? '',
      dia: d ? String(Number(d)) : '', mes: m ? String(Number(m)) : '', anio: a || '',
      objetivos: perfil.objetivos?.length ? perfil.objetivos : perfil.objetivo ? [perfil.objetivo] : [],
      rol: perfil.rol, entrenador_id: perfil.entrenador_id || '',
      fc_reposo: perfil.fc_reposo ?? '', fc_max: perfil.fc_max ?? '', sexo: perfil.sexo || '',
    });
    supabase.from('profiles').select('id, nombre').eq('rol', 'entrenador').then(({ data }) => setEntrenadores(data || []));
  }, [perfil]);

  if (!f) return (
    <Pantalla titulo="Mis datos" volver="/" perfil={perfil}>
      <div className={error ? 'error' : 'tarjeta peq'}>{error ? `No se pudo cargar tu perfil: ${error}` : cargando ? 'Cargando…' : 'No se encontró tu perfil.'}</div>
    </Pantalla>
  );

  const cambia = (k, v) => { setF({ ...f, [k]: v }); setOk(false); };
  const num = (x) => (x === '' ? null : Number(String(x).replace(',', '.')));
  const toggleObj = (o) => cambia('objetivos', f.objetivos.includes(o) ? f.objetivos.filter((x) => x !== o) : [...f.objetivos, o]);
  const fecha = f.dia && f.mes && f.anio ? `${f.anio}-${f.mes.padStart(2, '0')}-${f.dia.padStart(2, '0')}` : null;

  const guardar = async (e) => {
    e.preventDefault();
    const { error: e2 } = await supabase.from('profiles').update({
      nombre: f.nombre, peso_kg: num(f.peso_kg), altura_cm: num(f.altura_cm), cintura_cm: num(f.cintura_cm),
      fecha_nacimiento: fecha, objetivos: f.objetivos, objetivo: f.objetivos.join(', ') || null,
      rol: f.rol, entrenador_id: f.entrenador_id || null,
      fc_reposo: num(f.fc_reposo), fc_max: num(f.fc_max), ...(f.sexo || perfil.sexo ? { sexo: f.sexo || null } : {}),
    }).eq('id', user.id);
    if (e2) return alert('No se pudo guardar: ' + e2.message);
    setOk(true); recargar();
  };
  const campo = (k, t, decimal) => (
    <label>{t}<input inputMode={decimal ? 'decimal' : undefined} value={f[k]} onChange={(e) => cambia(k, e.target.value)} /></label>
  );
  const valorImc = imc(num(f.peso_kg), num(f.altura_cm));
  const pulsoPerfil = { fecha_nacimiento: fecha, fc_reposo: num(f.fc_reposo), fc_max: num(f.fc_max) };
  const pulso = datosPulso(pulsoPerfil);
  const zonasForm = zonasDe(pulsoPerfil);

  return (
    <Pantalla titulo="Mis datos" volver="/" perfil={perfil}>
      <NavDatos />
      <form className="tarjeta" onSubmit={guardar}>
        {campo('nombre', 'Nombre')}
        <div className="rejilla">
          {campo('peso_kg', 'Peso (kg)', true)}
          {campo('altura_cm', 'Altura (cm)', true)}
          {campo('cintura_cm', 'Cintura (cm)', true)}
        </div>
        <span className="peq">
          {valorImc ? <>IMC: <b style={{ color: 'var(--texto)' }}>{valorImc}</b>. </> : null}
          La cintura se mide con una cinta a la altura del ombligo, de pie y sin apretar. Es opcional.
        </span>

        <label>Sexo (para comparar los tests con los valores de referencia)<select value={f.sexo} onChange={(e) => cambia('sexo', e.target.value)}>
          <option value="">Prefiero no decirlo</option><option value="hombre">Hombre</option><option value="mujer">Mujer</option></select></label>
        <span className="peq" style={{ fontWeight: 600 }}>Fecha de nacimiento</span>
        <div className="rejilla">
          <select aria-label="Día" value={f.dia} onChange={(e) => cambia('dia', e.target.value)}>
            <option value="">Día</option>{Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
          <select aria-label="Mes" value={f.mes} onChange={(e) => cambia('mes', e.target.value)}>
            <option value="">Mes</option>{MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <select aria-label="Año" value={f.anio} onChange={(e) => cambia('anio', e.target.value)}>
            <option value="">Año</option>{Array.from({ length: 90 }, (_, i) => ANIO - 10 - i).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>

        <span className="peq" style={{ fontWeight: 600 }}>Objetivos (puedes elegir varios)</span>
        <div className="chips">
          {OBJETIVOS.map((o) => (
            <button type="button" key={o} className={`chip ${f.objetivos.includes(o) ? 'on' : ''}`} aria-pressed={f.objetivos.includes(o)} onClick={() => toggleObj(o)}>{o}</button>
          ))}
        </div>

        <span className="peq" style={{ fontWeight: 600 }}>Pulso para el cardio</span>
        <div className="rejilla">
          {campo('fc_reposo', 'FC en reposo (ppm)')}
          <label>FC máxima (ppm)<input inputMode="decimal" value={f.fc_max} placeholder={pulso.estimada ? `${pulso.estimada} (estimada)` : ''} onChange={(e) => cambia('fc_max', e.target.value)} /></label>
        </div>
        <span className="peq">
          FC en reposo: mídela por la mañana al despertar, tumbado, durante 1 minuto (o mira la media del reloj).
          FC máxima: si no la has medido en una prueba, la estimamos con tu edad (208 − 0,7 × edad{pulso.edad ? ` = ${pulso.estimada}` : ''}).
          {pulso.reposo ? ' Con la FC en reposo las zonas se calculan con Karvonen, que es más preciso.' : ''}
        </span>
        {zonasForm && <TablaZonas zonas={zonasForm} compacta />}

        <label>Mi entrenador<select value={f.entrenador_id} onChange={(e) => cambia('entrenador_id', e.target.value)}>
          <option value="">Sin entrenador</option>{entrenadores.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>
        <label>Tipo de cuenta<select value={f.rol} onChange={(e) => cambia('rol', e.target.value)}>
          <option value="usuario">Usuario</option><option value="entrenador">Entrenador</option></select></label>
        <button className="btn">{ok ? 'Guardado ✓' : 'Guardar'}</button>
      </form>
      <p className="peq">Si eres entrenador y también entrenas, elige "Entrenador" y ponte a ti mismo como entrenador: así puedes crearte tus propias rutinas.</p>
    </Pantalla>
  );
}
