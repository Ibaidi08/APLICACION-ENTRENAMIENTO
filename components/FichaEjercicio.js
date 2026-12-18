'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import ImagenEjercicio, { imagenesDe } from '@/components/ImagenEjercicio';
import { dibujosDe } from '@/lib/dibujos';
import { TIPO, enlaceVideo, youtubeEmbed } from '@/lib/tiposEjercicio';
import { videoDe } from '@/lib/videos';

// Ventana con el ejercicio en grande: movimiento animado, posición inicial y final, músculos y vídeo.
// Con editable (entrenador) se puede pegar un enlace de YouTube para verlo dentro de la app.
export default function FichaEjercicio({ ejercicio, onCerrar, editable = false, onCambio }) {
  const [e, setE] = useState(ejercicio);
  const [enlace, setEnlace] = useState('');
  const [msg, setMsg] = useState(null);
  const [modo, setModo] = useState('auto');
  useEffect(() => { setE(ejercicio); setEnlace(ejercicio?.video_url || ''); setMsg(null); setModo('auto'); }, [ejercicio]);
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
  const yt = youtubeEmbed(videoDe(e));
  const imgs = imagenesDe(e, modo);
  const hayDibujo = dibujosDe(e).length > 0;
  const hayFoto = (e.imagenes || []).length > 0;
  const esDibujo = imgs[0]?.startsWith('/ejercicios-dibujo/');
  return (
    <div className="velo velo-centro" onClick={onCerrar}>
      <div className="ej-ficha" role="dialog" aria-label={e.nombre} onClick={(ev) => ev.stopPropagation()}>
        <div className="fila entre">
          <span className="ej-tipo" style={{ color: tipo?.color }}>{tipo?.nombre}</span>
          <button className="icono-btn" aria-label="Cerrar" onClick={onCerrar}>✕</button>
        </div>
        <h2 style={{ fontSize: 26 }}>{e.nombre}</h2>
        {hayDibujo && hayFoto && (
          <div className="ej-modo" role="group" aria-label="Ver como">
            <button type="button" className={esDibujo ? 'activo' : ''} onClick={() => setModo('dibujo')}>✎ Dibujo</button>
            <button type="button" className={!esDibujo ? 'activo' : ''} onClick={() => setModo('foto')}>Foto</button>
          </div>
        )}
        <ImagenEjercicio ejercicio={e} alto="min(52vh, 420px)" modo={modo} />
        {imgs.length === 2 && (
          <div className={`ej-pasos${esDibujo ? ' dibujo' : ''}`}>
            {imgs.map((src, k) => (
              <figure key={src}>
                <img src={src} alt={`${e.nombre}: ${k === 0 ? 'posición inicial' : 'posición final'}`} />
                <figcaption>{k === 0 ? '1 · Posición inicial' : '2 · Posición final'}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {esDibujo && (
          <span className="peq" style={{ marginTop: -6 }}>Dibujos: <a className="enlace" href="https://github.com/everkinetic/data" target="_blank" rel="noopener noreferrer">Everkinetic</a> · <a className="enlace" href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></span>
        )}
        {yt && <iframe className="ej-video" src={yt} title={`Vídeo: ${e.nombre}`} allow="encrypted-media; picture-in-picture" allowFullScreen />}
        <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))' }}>
          <div className="dato"><span className="peq">Material</span><b style={{ fontSize: 16 }}>{e.equipo || '—'}</b></div>
          <div className="dato"><span className="peq">Nivel</span><b style={{ fontSize: 16 }}>{e.nivel || '—'}</b></div>
          <div className="dato"><span className="peq">Músculo principal</span><b style={{ fontSize: 16 }}>{e.grupo || '—'}</b></div>
        </div>
        {e.musculos?.length > 0 && <div className="chips">{e.musculos.map((m) => <span key={m} className="chip">{m}</span>)}</div>}
        {e.evitar_si?.length > 0 && <div className="aviso peq">Evitar si: {e.evitar_si.join(', ').toLowerCase()}.</div>}
        {!yt && !editable && (
          <a className="btn" href={enlaceVideo(e)} target="_blank" rel="noopener noreferrer">▶ Ver vídeos de la técnica en YouTube</a>
        )}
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
