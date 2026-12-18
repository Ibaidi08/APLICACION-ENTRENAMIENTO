'use client';
import { useEffect, useMemo, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import { supabase } from '@/lib/supabase';
import { TIPOS, TIPO, enlaceVideo, youtubeEmbed } from '@/lib/tiposEjercicio';

export default function Ejercicios() {
  const { user, perfil } = useSesion();
  const [lista, setLista] = useState([]);
  const [tipo, setTipo] = useState('todos');
  const [busca, setBusca] = useState('');
  const [abierto, setAbierto] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('ejercicios').select('*').order('nombre').then(({ data, error }) => { setLista(data || []); setError(error?.message || null); });
  }, [user]);

  const cuenta = useMemo(() => { const c = {}; lista.forEach((e) => { c[e.tipo || 'otros'] = (c[e.tipo || 'otros'] || 0) + 1; }); return c; }, [lista]);
  const txt = busca.trim().toLowerCase();
  const vistos = lista.filter((e) => (tipo === 'todos' || (e.tipo || 'otros') === tipo)
    && (!txt || e.nombre.toLowerCase().includes(txt) || (e.musculos || []).some((m) => m.toLowerCase().includes(txt)) || (e.grupo || '').toLowerCase().includes(txt)));
  const sinTipos = lista.length > 0 && lista.every((e) => !e.tipo);

  return (
    <Pantalla titulo="Ejercicios" subtitulo={`${lista.length} ejercicios en la biblioteca`} perfil={perfil}>
      {error && <div className="error">{error}</div>}
      {sinTipos && <div className="aviso">Falta cargar la biblioteca completa: ejecuta el archivo <b>supabase/ejercicios-biblioteca.sql</b> en Supabase.</div>}
      <div className="ej-filtros">
        <input className="ej-busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre o músculo: glúteo, press, dorsales…" />
        <div className="chips">
          <button className={`chip ${tipo === 'todos' ? 'on' : ''}`} onClick={() => setTipo('todos')}>Todos</button>
          {TIPOS.filter((t) => cuenta[t.id]).map((t) => (
            <button key={t.id} className={`chip ${tipo === t.id ? 'on' : ''}`} onClick={() => setTipo(t.id)}>
              <span className="punto" style={{ background: t.color }} />{t.nombre} <span className="peq">{cuenta[t.id]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="ej-rejilla">
        {vistos.map((e) => (
          <button key={e.id} className="ej-tarjeta" onClick={() => setAbierto(e)}>
            <ImagenEjercicio ejercicio={e} alto={150} animar={false} />
            <span className="ej-info">
              <span className="ej-tipo" style={{ color: TIPO[e.tipo || 'otros']?.color }}>{TIPO[e.tipo || 'otros']?.nombre}</span>
              <strong>{e.nombre}</strong>
              <span className="peq">{(e.musculos?.length ? e.musculos.slice(0, 3).join(' · ') : e.grupo) || ' '}</span>
            </span>
          </button>
        ))}
        {vistos.length === 0 && <div className="tarjeta peq">No hay ejercicios con ese filtro.</div>}
      </div>

      {abierto && (
        <div className="velo" onClick={() => setAbierto(null)}>
          <div className="ej-ficha" role="dialog" aria-label={abierto.nombre} onClick={(e) => e.stopPropagation()}>
            <div className="fila entre">
              <span className="ej-tipo" style={{ color: TIPO[abierto.tipo || 'otros']?.color }}>{TIPO[abierto.tipo || 'otros']?.nombre}</span>
              <button className="icono-btn" aria-label="Cerrar" onClick={() => setAbierto(null)}>✕</button>
            </div>
            <h2 style={{ fontSize: 24 }}>{abierto.nombre}</h2>
            {youtubeEmbed(abierto.video_url)
              ? <iframe className="ej-video" src={youtubeEmbed(abierto.video_url)} title={`Vídeo: ${abierto.nombre}`} allow="encrypted-media; picture-in-picture" allowFullScreen />
              : <ImagenEjercicio ejercicio={abierto} alto={280} />}
            <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))' }}>
              <div className="dato"><span className="peq">Material</span><b style={{ fontSize: 16 }}>{abierto.equipo || '—'}</b></div>
              <div className="dato"><span className="peq">Nivel</span><b style={{ fontSize: 16 }}>{abierto.nivel || '—'}</b></div>
              <div className="dato"><span className="peq">Músculo principal</span><b style={{ fontSize: 16 }}>{abierto.grupo || '—'}</b></div>
            </div>
            {abierto.musculos?.length > 0 && <div className="chips">{abierto.musculos.map((m) => <span key={m} className="chip">{m}</span>)}</div>}
            {abierto.evitar_si?.length > 0 && <div className="aviso peq">Evitar si: {abierto.evitar_si.join(', ').toLowerCase()}.</div>}
            <a className="btn" href={enlaceVideo(abierto)} target="_blank" rel="noopener noreferrer">
              {abierto.video_url ? 'Ver vídeo' : 'Ver vídeos de la técnica en YouTube'}
            </a>
          </div>
        </div>
      )}
    </Pantalla>
  );
}
