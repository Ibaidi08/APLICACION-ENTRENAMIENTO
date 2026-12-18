'use client';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import { TIPO, enlaceVideo, youtubeEmbed } from '@/lib/tiposEjercicio';

// Ventana con el ejercicio en grande: movimiento animado, posición inicial y final, músculos y vídeo.
export default function FichaEjercicio({ ejercicio: e, onCerrar }) {
  if (!e) return null;
  const tipo = TIPO[e.tipo || 'otros'];
  const yt = youtubeEmbed(e.video_url);
  const imgs = e.imagenes || [];
  return (
    <div className="velo velo-centro" onClick={onCerrar}>
      <div className="ej-ficha" role="dialog" aria-label={e.nombre} onClick={(ev) => ev.stopPropagation()}>
        <div className="fila entre">
          <span className="ej-tipo" style={{ color: tipo?.color }}>{tipo?.nombre}</span>
          <button className="icono-btn" aria-label="Cerrar" onClick={onCerrar}>✕</button>
        </div>
        <h2 style={{ fontSize: 26 }}>{e.nombre}</h2>
        {yt && <iframe className="ej-video" src={yt} title={`Vídeo: ${e.nombre}`} allow="encrypted-media; picture-in-picture" allowFullScreen />}
        <ImagenEjercicio ejercicio={e} alto="min(52vh, 420px)" />
        {imgs.length === 2 && (
          <div className="ej-pasos">
            {imgs.map((src, k) => (
              <figure key={src}>
                <img src={src} alt={`${e.nombre}: ${k === 0 ? 'posición inicial' : 'posición final'}`} />
                <figcaption>{k === 0 ? '1 · Posición inicial' : '2 · Posición final'}</figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))' }}>
          <div className="dato"><span className="peq">Material</span><b style={{ fontSize: 16 }}>{e.equipo || '—'}</b></div>
          <div className="dato"><span className="peq">Nivel</span><b style={{ fontSize: 16 }}>{e.nivel || '—'}</b></div>
          <div className="dato"><span className="peq">Músculo principal</span><b style={{ fontSize: 16 }}>{e.grupo || '—'}</b></div>
        </div>
        {e.musculos?.length > 0 && <div className="chips">{e.musculos.map((m) => <span key={m} className="chip">{m}</span>)}</div>}
        {e.evitar_si?.length > 0 && <div className="aviso peq">Evitar si: {e.evitar_si.join(', ').toLowerCase()}.</div>}
        <a className="btn" href={enlaceVideo(e)} target="_blank" rel="noopener noreferrer">
          {e.video_url ? 'Abrir el vídeo' : '▶ Ver vídeos de la técnica en YouTube'}
        </a>
      </div>
    </div>
  );
}
