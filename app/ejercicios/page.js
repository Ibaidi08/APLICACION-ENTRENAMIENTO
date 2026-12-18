'use client';
import { useEffect, useMemo, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import { supabase } from '@/lib/supabase';
import { TIPOS, TIPO, GRUPOS, enGrupo } from '@/lib/tiposEjercicio';
import FichaEjercicio from '@/components/FichaEjercicio';
import { videoDe } from '@/lib/videos';
import { dibujosDe } from '@/lib/dibujos';

export default function Ejercicios() {
  const { user, perfil } = useSesion();
  const [lista, setLista] = useState([]);
  const [tipo, setTipo] = useState('todos');
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState('todos');
  const [abierto, setAbierto] = useState(null);
  const [encima, setEncima] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('ejercicios').select('*').order('nombre').then(({ data, error }) => { setLista(data || []); setError(error?.message || null); });
  }, [user]);

  const cuenta = useMemo(() => { const c = {}; lista.forEach((e) => { c[e.tipo || 'otros'] = (c[e.tipo || 'otros'] || 0) + 1; }); return c; }, [lista]);
  const txt = busca.trim().toLowerCase();
  const vistos = lista.filter((e) => (tipo === 'todos' || (e.tipo || 'otros') === tipo) && enGrupo(e, grupo)
    && (!txt || e.nombre.toLowerCase().includes(txt) || (e.musculos || []).some((m) => m.toLowerCase().includes(txt)) || (e.grupo || '').toLowerCase().includes(txt)));
  const sinTipos = lista.length > 0 && lista.every((e) => !e.tipo);

  return (
    <Pantalla titulo="Ejercicios" subtitulo={`${lista.length} ejercicios en la biblioteca`} perfil={perfil}>
      {error && <div className="error">{error}</div>}
      {sinTipos && <div className="aviso">Falta cargar la biblioteca completa: ejecuta el archivo <b>supabase/ejercicios-biblioteca.sql</b> en Supabase.</div>}
      <div className="ej-filtros">
        <input className="ej-busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre o músculo: glúteo, press, dorsales…" />
        <span className="ej-filtro-tit">Grupo muscular</span>
        <div className="chips">
          <button className={`chip ${grupo === 'todos' ? 'on' : ''}`} onClick={() => setGrupo('todos')}>Todos</button>
          {GRUPOS.filter((g) => lista.some((e) => enGrupo(e, g.id))).map((g) => (
            <button key={g.id} className={`chip ${grupo === g.id ? 'on' : ''}`} onClick={() => setGrupo(g.id)}>{g.nombre}</button>
          ))}
        </div>
        <span className="ej-filtro-tit">Tipo</span>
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
          <button key={e.id} className="ej-tarjeta" onClick={() => setAbierto(e)} onMouseEnter={() => setEncima(e.id)} onMouseLeave={() => setEncima(null)}>
            <ImagenEjercicio ejercicio={e} alto={150} animar={encima === e.id} />
            <span className="ej-info">
              <span className="ej-tipo" style={{ color: TIPO[e.tipo || 'otros']?.color }}>{TIPO[e.tipo || 'otros']?.nombre}</span>
              <strong>{e.nombre}</strong>
              <span className="peq">{(e.musculos?.length ? e.musculos.slice(0, 3).join(' · ') : e.grupo) || ' '}</span>
              <span className="ej-ver">{dibujosDe(e).length ? '✎ Dibujo · ' : ''}{videoDe(e) ? '▶ Vídeo · ' : ''}Ver en grande →</span>
            </span>
          </button>
        ))}
        {vistos.length === 0 && <div className="tarjeta peq">No hay ejercicios con ese filtro.</div>}
      </div>

      <FichaEjercicio ejercicio={abierto} onCerrar={() => setAbierto(null)} editable={perfil?.rol === 'entrenador'}
        onCambio={(n) => setLista((l) => l.map((x) => (x.id === n.id ? n : x)))} />
    </Pantalla>
  );
}
