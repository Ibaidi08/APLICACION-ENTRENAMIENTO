'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import { TIPO, youtubeEmbed } from '@/lib/tiposEjercicio';
import { modeloDe } from '@/lib/modelos';
import { ilustracionDe } from '@/lib/ilustraciones';

// Ventana con el ejercicio en grande: el muñeco animado, posición inicial y final y músculos.
// Con editable (entrenador) se puede pegar un enlace de YouTube propio para verlo dentro de la app.
export default function FichaEjercicio({ ejercicio, onCerrar, editable = false, onCambio }) {
  const [e, setE] = useState(ejercicio);
  const [enlace, setEnlace] = useState('');
  const [msg, setMsg] = useState(null);
  useEffect(() => { setE(ejercicio); setEnlace(ejercicio?.video_url || ''); setMsg(null); }, [ejercicio]);
  if (!e) return null;
  const guardarVideo = async () => {
    const url = enlace.trim();
    if (url && !youtubeEmbed(url)) return setMsg({ tipo: 'error', txt: 'Ese enlace no parece de YouTube. Copia la dirección del vídeo (youtube.com/watch?v=… o youtu.be/…).' });
    const { error } = await supabase.from('ejercicios').update({ video_url: url || null }).eq('id', e.id);
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    const nuevo = { ...e, video_url: url || null };
    setE(nuevo); onCambio?.(nuevo);
    setMsg({ tipo: 'aviso', txt: url ? 'Vídeo guardado. Ya se ve aquí y en las sesiones de tus clientes.' : 'Vídeo quitado.' });
  };
  const tipo = TIPO[e.tipo || 'otros'];
  const yt = youtubeEmbed(e.video_url);
  const ilu = ilustracionDe(e.nombre);
  const m = modeloDe(e.nombre);
  return (
    <div className="velo velo-centro" onClick={onCerrar}>
      <div className="ej-ficha" role="dialog" aria-label={e.nombre} onClick={(ev) => ev.stopPropagation()}>
        <div className="fila entre">
          <span className="ej-tipo" style={{ color: tipo?.color }}>{tipo?.nombre}</span>
          <button className="icono-btn" aria-label="Cerrar" onClick={onCerrar}>✕</button>
        </div>
        <h2 style={{ fontSize: 26 }}>{e.nombre}</h2>
        <ImagenEjercicio ejercicio={e} alto="min(46vh, 380px)" />
        {(ilu || (m && !m.bucle)) && (
          <div className="ej-pasos">
            {['inicial', 'final'].map((p, k) => (
              <figure key={p}>
                <ImagenEjercicio ejercicio={e} alto={120} pose={p} />
                <figcaption>{k === 0 ? '1 · Posición inicial' : '2 · Posición final'}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {(m || ilu) && <span className="peq ej-leyenda"><i aria-hidden="true" /> En rojo, los músculos que más trabajan</span>}
        {yt && <iframe className="ej-video" src={yt} title={`Vídeo: ${e.nombre}`} allow="encrypted-media; picture-in-picture" allowFullScreen />}
        <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))' }}>
          <div className="dato"><span className="peq">Material</span><b style={{ fontSize: 16 }}>{e.equipo || '—'}</b></div>
          <div className="dato"><span className="peq">Nivel</span><b style={{ fontSize: 16 }}>{e.nivel || '—'}</b></div>
          <div className="dato"><span className="peq">Músculo principal</span><b style={{ fontSize: 16 }}>{e.grupo || '—'}</b></div>
        </div>
        {e.musculos?.length > 0 && <div className="chips">{e.musculos.map((m) => <span key={m} className="chip">{m}</span>)}</div>}
        {e.evitar_si?.length > 0 && <div className="aviso peq">Evitar si: {e.evitar_si.join(', ').toLowerCase()}.</div>}
        {editable && (
          <section className="tarjeta" style={{ background: '#fff' }}>
            <strong>{yt ? 'Cambiar el vídeo' : 'Poner un vídeo dentro de la app'}</strong>
            <span className="peq">1. Busca el vídeo en YouTube. 2. Copia su enlace. 3. Pégalo aquí y guarda. Desde ese momento se verá dentro de la app.</span>
            <a className="btn sec" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${e.nombre} técnica`)}`} target="_blank" rel="noopener noreferrer">Buscar "{e.nombre}" en YouTube</a>
            <div className="fila" style={{ gap: 8 }}>
              <input style={{ flex: 1, minWidth: 0 }} value={enlace} onChange={(ev) => setEnlace(ev.target.value)} placeholder="https://www.youtube.com/watch?v=…" aria-label="Enlace de YouTube" />
              <button className="btn" style={{ width: 'auto', padding: '12px 18px' }} onClick={guardarVideo}>Guardar</button>
            </div>
            {msg && <div className={msg.tipo}>{msg.txt}</div>}
          </section>
        )}
      </div>
    </div>
  );
}
