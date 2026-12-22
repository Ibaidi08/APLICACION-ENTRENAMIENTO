'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { leerActividad, sesionDeActividad } from '@/lib/actividad';
import { ritmo } from '@/lib/zonas';
import { RepartoZonas } from '@/components/Zonas';
import GraficoActividad from '@/components/GraficoActividad';

const fechaLarga = (f, h) => {
  const t = new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return `${t[0].toUpperCase()}${t.slice(1)}${h ? ` · ${h}` : ''}`;
};
const falta = (e) => /column|schema cache|does not exist/i.test(e?.message || '');

// Guarda una actividad. Si la base de datos aún no tiene las columnas nuevas
// (falta ejecutar cardio_garmin.sql), guarda lo básico igualmente.
export async function guardarActividad(fila) {
  const { base, extra } = fila;
  // ¿Ya estaba? Por el identificador del reloj o por fecha y hora de inicio.
  let ya = await supabase.from('sesiones').select('id').eq('usuario_id', base.usuario_id).eq('externo_id', extra.externo_id).limit(1);
  if (ya.error || !ya.data?.length) ya = await supabase.from('sesiones').select('id').eq('usuario_id', base.usuario_id).eq('tipo', 'cardio').eq('fecha', base.fecha).eq('hora', base.hora).limit(1);
  if (!ya.error && ya.data?.length) {
    // Si se guardó antes sin el gráfico, se completa ahora.
    const id = ya.data[0].id;
    const up = await supabase.from('sesiones').update({ ...extra, min_zonas: base.min_zonas, fc_media: base.fc_media }).eq('id', id);
    return { id, repetida: true, basica: !!up.error && falta(up.error) };
  }
  let r = await supabase.from('sesiones').insert({ ...base, ...extra }).select('id').single();
  if (r.error && falta(r.error)) {
    r = await supabase.from('sesiones').insert(base).select('id').single();
    if (!r.error) return { id: r.data?.id, basica: true };
  }
  if (r.error) throw new Error(r.error.message);
  return { id: r.data?.id };
}

export default function ImportarActividad({ user, zonas, alGuardar }) {
  const input = useRef(null);
  const [lista, setLista] = useState([]);
  const [leyendo, setLeyendo] = useState(false);
  const [ayuda, setAyuda] = useState(false);
  const [aviso, setAviso] = useState(null);

  const elegir = async (files) => {
    setLeyendo(true); setAviso(null);
    const nuevos = [];
    for (const f of [...files]) {
      try {
        const a = await leerActividad(f);
        nuevos.push({ nombre: f.name, fila: sesionDeActividad(a, zonas, user.id), estado: 'nueva' });
      } catch (e) { nuevos.push({ nombre: f.name, error: e.message }); }
    }
    setLista((l) => [...nuevos, ...l]); setLeyendo(false);
    if (input.current) input.current.value = '';
  };

  const guardar = async (k) => {
    const it = lista[k];
    setLista((l) => l.map((x, j) => (j === k ? { ...x, estado: 'guardando' } : x)));
    try {
      const r = await guardarActividad(it.fila);
      if (r.basica) setAviso('Guardada sin el gráfico: falta ejecutar una vez el archivo cardio_garmin.sql en Supabase (SQL Editor) para guardar las pulsaciones segundo a segundo. Después vuelve a subir el archivo y se completa.');
      setLista((l) => l.map((x, j) => (j === k ? { ...x, estado: r.repetida ? 'repetida' : 'guardada', id: r.id } : x)));
      alGuardar?.();
    } catch (e) { setLista((l) => l.map((x, j) => (j === k ? { ...x, estado: 'nueva', fallo: e.message } : x))); }
  };
  const pendientes = lista.map((x, k) => (x.fila && x.estado === 'nueva' ? k : -1)).filter((k) => k >= 0);

  return (
    <section className="tarjeta importar">
      <div className="fila entre" style={{ gap: 8, flexWrap: 'wrap' }}>
        <h2>Importar del reloj</h2>
        <button className="chip on" onClick={() => input.current?.click()} disabled={leyendo}>{leyendo ? 'Leyendo…' : '⤒ Subir archivo'}</button>
      </div>
      <input ref={input} type="file" multiple accept=".fit,.FIT,.tcx,.gpx,.zip,application/zip,application/octet-stream" hidden onChange={(e) => e.target.files?.length && elegir(e.target.files)} />
      <span className="peq">Sube el archivo de tu Garmin (.fit o el .zip tal cual), o un .tcx / .gpx de otro reloj. La app calcula tus minutos en cada zona con tus pulsaciones.</span>
      <button className="enlace" style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, color: 'var(--turq-txt)', cursor: 'pointer', fontSize: 14 }} onClick={() => setAyuda(!ayuda)}>
        {ayuda ? 'Ocultar' : '¿Cómo saco el archivo de Garmin Connect?'}
      </button>
      {ayuda && (
        <ol className="peq pasos-ayuda">
          <li><b>En el ordenador:</b> entra en connect.garmin.com, abre la actividad, pulsa el engranaje ⚙ (arriba a la derecha) y elige <b>Exportar original</b>. Se descarga un .zip: súbelo aquí tal cual.</li>
          <li><b>En el móvil:</b> la app de Garmin Connect no deja exportar; abre connect.garmin.com en el navegador del móvil y haz lo mismo.</li>
          <li>Puedes subir varias actividades a la vez. Si subes una que ya estaba, no se duplica.</li>
        </ol>
      )}
      {aviso && <div className="aviso">{aviso}</div>}
      {pendientes.length > 1 && <button className="btn" onClick={() => pendientes.forEach(guardar)}>Guardar las {pendientes.length}</button>}
      {lista.map((it, k) => it.error ? (
        <div key={k} className="error">{it.nombre}: {it.error}</div>
      ) : (
        <article key={k} className="act-prev">
          <div className="fila entre" style={{ gap: 8, alignItems: 'flex-start' }}>
            <span><strong>{it.fila.base.titulo}</strong><br /><span className="peq">{fechaLarga(it.fila.base.fecha, it.fila.base.hora)}</span></span>
            {it.estado === 'nueva' && <button className="chip on" onClick={() => guardar(k)}>Guardar</button>}
            {it.estado === 'guardando' && <span className="peq">Guardando…</span>}
            {it.estado === 'guardada' && <Link className="chip" href={`/sesion/${it.id}`}>✓ Guardada · ver</Link>}
            {it.estado === 'repetida' && <Link className="chip" href={`/sesion/${it.id}`}>Ya estaba · actualizada · ver</Link>}
          </div>
          {it.fallo && <div className="error">{it.fallo}</div>}
          <Datos s={{ ...it.fila.base, ...it.fila.extra }} />
          <GraficoActividad serie={it.fila.extra.serie} zonas={zonas} />
          {it.fila.base.min_zonas && <RepartoZonas minutos={it.fila.base.min_zonas} />}
        </article>
      ))}
    </section>
  );
}

// Fila de datos principales de una actividad.
export function Datos({ s }) {
  const r = ritmo(s.duracion_min, s.distancia_km);
  const d = [
    ['Duración', s.serie?.t?.length && (s.serie.t[s.serie.t.length - 1] || 0) < 180 ? `${s.serie.t[s.serie.t.length - 1]} s` : s.duracion_min ? `${s.duracion_min}′` : null],
    ['Distancia', s.distancia_km ? `${s.distancia_km} km` : null],
    [s.deporte === 'Bici' ? 'Velocidad' : 'Ritmo', s.deporte === 'Bici' ? (s.duracion_min && s.distancia_km ? `${Math.round((s.distancia_km / (s.duracion_min / 60)) * 10) / 10} km/h` : null) : r],
    ['FC media', s.fc_media ? `${s.fc_media} ppm` : null],
    ['FC máx', s.fc_max ? `${s.fc_max} ppm` : null],
    ['Desnivel +', s.desnivel_m ? `${s.desnivel_m} m` : null],
    ['Calorías', s.calorias ? `${s.calorias} kcal` : null],
    ['Potencia media', s.serie?.p_media ? `${s.serie.p_media} W` : null],
    ['Potencia máx', s.serie?.p_max ? `${s.serie.p_max} W` : null],
    ['Cadencia media', s.serie?.cad_media ? `${s.serie.cad_media} rpm` : null],
  ].filter((x) => x[1]);
  return <div className="act-datos">{d.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>;
}
