'use client';
import { useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import NavDatos from '@/components/NavDatos';
import { useSesion } from '@/components/useSesion';
import { supabase, RESTRICCIONES } from '@/lib/supabase';
import { ZONAS, FASES } from '@/lib/datos';
import Recomendaciones from '@/components/Recomendaciones';
import AnalisisLesion from '@/components/AnalisisLesion';
import { CampoFecha } from '@/components/CampoFecha';

const VACIA = { zona: 'Rodilla', diagnostico: '', fecha_informe: '', fase: 'Readaptación', dolor: 0, restricciones: [] };

export default function Lesiones() {
  const { user, perfil } = useSesion();
  const [lista, setLista] = useState([]);
  const [f, setF] = useState(VACIA);
  const [afectados, setAfectados] = useState([]);

  const cargar = async () => {
    const { data } = await supabase.from('lesiones').select('*').eq('usuario_id', user.id).eq('activa', true).order('creado', { ascending: false });
    setLista(data || []);
  };
  useEffect(() => { if (user) cargar(); }, [user]);
  useEffect(() => {
    if (!f.restricciones.length) return setAfectados([]);
    supabase.from('ejercicios').select('nombre, evitar_si').overlaps('evitar_si', f.restricciones).then(({ data }) => setAfectados(data || []));
  }, [f.restricciones]);

  const toggle = (r) => setF({ ...f, restricciones: f.restricciones.includes(r) ? f.restricciones.filter((x) => x !== r) : [...f.restricciones, r] });
  const guardar = async (e) => {
    e.preventDefault();
    await supabase.from('lesiones').insert({ ...f, usuario_id: user.id, fecha_informe: f.fecha_informe || null });
    setF(VACIA); cargar();
  };
  const cambiarFase = async (id, fase) => { await supabase.from('lesiones').update({ fase }).eq('id', id); cargar(); };
  const alta = async (id) => { await supabase.from('lesiones').update({ activa: false }).eq('id', id); cargar(); };

  return (
    <Pantalla titulo="Mis lesiones" subtitulo="Copia lo que pone tu informe" perfil={perfil}>
      <NavDatos />
      {lista.map((l) => (
        <section key={l.id} className="tarjeta">
          <div className="fila entre"><strong>{l.zona}</strong><span className="peq">{l.fase} · dolor {l.dolor}/10</span></div>
          {l.diagnostico && <span>{l.diagnostico}</span>}
          {l.restricciones.length > 0 && <div className="chips">{l.restricciones.map((r) => <span key={r} className="chip on">{r}</span>)}</div>}
          <AnalisisLesion lesion={l} vista="usuario" />
          <div className="aviso"><Recomendaciones lesion={l} /></div>
          <label>Fase actual<select value={l.fase || 'Readaptación'} onChange={(e) => cambiarFase(l.id, e.target.value)}>{FASES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <button className="btn sec" onClick={() => alta(l.id)}>Ya estoy recuperado</button>
        </section>
      ))}
      <form className="tarjeta" onSubmit={guardar}>
        <h2>Añadir lesión</h2>
        <div className="rejilla" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
          <label>Zona<select value={f.zona} onChange={(e) => setF({ ...f, zona: e.target.value })}>{ZONAS.map((z) => <option key={z}>{z}</option>)}</select></label>
          <CampoFecha etiqueta="Fecha del informe" value={f.fecha_informe} rapidos={false} onChange={(v) => setF({ ...f, fecha_informe: v })} />
        </div>
        <label>Lado y diagnóstico (tal como aparece en el informe)<input value={f.diagnostico} onChange={(e) => setF({ ...f, diagnostico: e.target.value })} /></label>
        <div className="rejilla" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
          <label>Fase<select value={f.fase} onChange={(e) => setF({ ...f, fase: e.target.value })}>{FASES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label>Dolor hoy (0–10)<input type="number" min="0" max="10" value={f.dolor} onChange={(e) => setF({ ...f, dolor: Number(e.target.value) })} /></label>
        </div>
        <span className="peq" style={{ fontWeight: 600 }}>Restricciones que indica el médico o fisio</span>
        <div className="chips">{RESTRICCIONES.map((r) => <button type="button" key={r} className={`chip ${f.restricciones.includes(r) ? 'on' : ''}`} onClick={() => toggle(r)}>{r}</button>)}</div>
        {afectados.length > 0 && (
          <div className="aviso">Se ocultarán de tus rutinas: {afectados.map((a) => a.nombre).join(', ')}. Tu entrenador revisará los cambios.</div>
        )}
        <AnalisisLesion lesion={f} vista="usuario" />
        <button className="btn">Guardar y avisar al entrenador</button>
      </form>
    </Pantalla>
  );
}
