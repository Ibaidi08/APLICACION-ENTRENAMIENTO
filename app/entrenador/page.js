'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { avisos as avisosWellness } from '@/lib/wellness';
import Recomendaciones from '@/components/Recomendaciones';
import AnalisisLesion from '@/components/AnalisisLesion';
import PanelTests from '@/components/PanelTests';
import PanelAntropometria from '@/components/PanelAntropometria';
import PanelNutricion from '@/components/PanelNutricion';
import PanelProgreso from '@/components/PanelProgreso';
import Marca from '@/components/Marca';
import { CampoFecha, CampoHora } from '@/components/CampoFecha';
import ImagenEjercicio from '@/components/ImagenEjercicio';
import FichaEjercicio from '@/components/FichaEjercicio';
import { TIPOS, TIPO, GRUPOS, enGrupo } from '@/lib/tiposEjercicio';
import { PLANTILLAS, ZONAS_FC, DEPORTES, zonasDe, duracionBloques, minutosBloque } from '@/lib/zonas';
import { TiraBloques, TablaZonas } from '@/components/Zonas';

const NUEVA = () => ({ fecha: hoyISO(), hora: '', tipo: 'fuerza', titulo: '', duracion_min: 60, notas: '', deporte: 'Correr', bloques: [] });
const BLOQUE = () => ({ rep: 1, min: 10, zona: 2, rec_min: 0, rec_zona: 1, nota: '' });

export default function Entrenador() {
  const { user, perfil, cargando } = useSesion();
  const [clientes, setClientes] = useState([]);
  const [cli, setCli] = useState(null);
  const [lesiones, setLesiones] = useState([]);
  const [well, setWell] = useState([]);
  const [proximas, setProximas] = useState([]);
  const [lib, setLib] = useState([]);
  const [busca, setBusca] = useState('');
  const [tipoLib, setTipoLib] = useState('todos');
  const [ficha, setFicha] = useState(null);
  const [pestana, setPestana] = useState('sesiones');
  const [testSel, setTestSel] = useState(null);
  const [verAnalisis, setVerAnalisis] = useState({});
  const [grupoLib, setGrupoLib] = useState('todos');
  const [ses, setSes] = useState(NUEVA());
  const [filas, setFilas] = useState([]);
  const [msg, setMsg] = useState(null);
  const [nuevoEj, setNuevoEj] = useState({ nombre: '', tipo: 'funcional', grupo: '', video_url: '' });

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('entrenador_id', user.id).neq('id', user.id).order('nombre').then(({ data }) => {
      // El entrenador siempre aparece primero, para poder planificarse sus propias sesiones.
      const yo = perfil ? [{ ...perfil, yo: true }] : [];
      const lista = [...yo, ...(data || [])];
      setClientes(lista); if (lista.length) setCli(lista[0]);
    });
    cargarLib();
  }, [user, perfil]);
  const cargarLib = () => supabase.from('ejercicios').select('*').order('nombre').then(({ data }) => setLib(data || []));

  const cargarCliente = async (c) => {
    const hace7 = new Date(); hace7.setDate(hace7.getDate() - 7);
    const [l, w, p] = await Promise.all([
      supabase.from('lesiones').select('*').eq('usuario_id', c.id).eq('activa', true),
      supabase.from('wellness').select('*').eq('usuario_id', c.id).gte('fecha', new Date(hace7.getTime() - hace7.getTimezoneOffset() * 60000).toISOString().slice(0, 10)),
      supabase.from('sesiones').select('*').eq('usuario_id', c.id).gte('fecha', hoyISO()).order('fecha').limit(10),
    ]);
    setLesiones(l.data || []); setWell(w.data || []); setProximas(p.data || []);
  };
  useEffect(() => { if (cli) cargarCliente(cli); }, [cli]);

  const restricciones = useMemo(() => [...new Set(lesiones.flatMap((l) => l.restricciones))], [lesiones]);
  const visibles = lib.filter((e) => !e.evitar_si.some((r) => restricciones.includes(r)) && (tipoLib === 'todos' || (e.tipo || 'otros') === tipoLib) && enGrupo(e, grupoLib)
    && (e.nombre.toLowerCase().includes(busca.toLowerCase()) || (e.musculos || []).some((m) => m.toLowerCase().includes(busca.toLowerCase()))));
  const ocultos = lib.length - lib.filter((e) => !e.evitar_si.some((r) => restricciones.includes(r))).length;
  const ultimoW = [...well].sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0];
  const avisosW = ultimoW ? avisosWellness(ultimoW.extra) : [];
  const wMedia = well.length ? (well.reduce((a, x) => a + x.fatiga + x.sueno + x.dolor + x.estres + x.animo, 0) / well.length).toFixed(1) : '—';

  const anadir = (e) => setFilas([...filas, { nombre: e.nombre, ejercicio_id: e.id, series: 3, reps: '10', intensidad: 'RIR 2', descanso: '1:30' }]);
  const editar = (i, k, v) => setFilas(filas.map((f, j) => (j === i ? { ...f, [k]: v } : f)));
  const quitar = (i) => setFilas(filas.filter((_, j) => j !== i));
  const mover = (i, d) => { const n = [...filas]; const t = n[i + d]; if (!t) return; n[i + d] = n[i]; n[i] = t; setFilas(n); };

  const cardio = ses.tipo === 'cardio';
  const ponBloques = (b) => setSes((x) => ({ ...x, bloques: b, duracion_min: duracionBloques(b) || x.duracion_min }));
  const editBloque = (i, k, v) => ponBloques(ses.bloques.map((b, j) => (j === i ? { ...b, [k]: k === 'nota' ? v : Number(v) } : b)));
  const usarPlantilla = (pl) => setSes((x) => ({ ...x, titulo: x.titulo || pl.titulo, bloques: pl.bloques.map((b) => ({ ...b })), duracion_min: duracionBloques(pl.bloques) }));
  const zonasCli = cli ? zonasDe(cli) : null;

  const asignar = async () => {
    if (!cli || !ses.titulo) return setMsg({ tipo: 'error', txt: 'Elige un cliente y pon un título a la sesión.' });
    const fila = { ...ses, hora: ses.hora || null, usuario_id: cli.id, entrenador_id: user.id };
    if (cardio) { if (!ses.bloques.length) return setMsg({ tipo: 'error', txt: 'Añade al menos un bloque (o elige una plantilla).' }); } else { delete fila.bloques; delete fila.deporte; }
    const { data, error } = await supabase.from('sesiones').insert(fila).select().single();
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    if (!cardio && filas.length) {
      const { error: e2 } = await supabase.from('sesion_ejercicios').insert(filas.map((f, i) => ({ ...f, series: Number(f.series) || 1, sesion_id: data.id, orden: i })));
      if (e2) return setMsg({ tipo: 'error', txt: e2.message });
    }
    setMsg({ tipo: 'aviso', txt: `Sesión asignada a ${cli.yo ? 'ti' : cli.nombre} para el ${new Date(ses.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}. Ya está en el calendario.` });
    setSes({ ...NUEVA(), fecha: ses.fecha, tipo: ses.tipo, deporte: ses.deporte }); setFilas([]); cargarCliente(cli);
  };
  const crearEj = async (e) => {
    e.preventDefault();
    await supabase.from('ejercicios').insert({ ...nuevoEj, creado_por: user.id });
    setNuevoEj({ nombre: '', tipo: nuevoEj.tipo, grupo: '', video_url: '' }); cargarLib();
  };

  if (cargando) return null;
  if (perfil?.rol !== 'entrenador') return (
    <div className="escritorio"><div className="tarjeta">Esta zona es solo para entrenadores. Cambia el tipo de cuenta en <Link href="/perfil">Mis datos</Link>.</div></div>
  );

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100dvh' }}>
      <aside style={{ flex: '1 1 240px', background: '#000', color: '#fff', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Link href="/" style={{ display: 'block', marginBottom: 6 }}><Marca tam={19} logo tamLogo={42} /></Link>
        <strong style={{ fontFamily: 'Space Grotesk', fontSize: 18 }}>Creador de rutinas</strong>
        <Link href="/" style={{ color: '#5EEAD4', fontSize: 13 }}>← Volver a la app</Link>
        <span style={{ fontSize: 12, color: '#A3A3A3', fontWeight: 600, marginTop: 8 }}>CLIENTES</span>
        {clientes.map((c, i) => (
          <button key={c.id} onClick={() => setCli(c)} style={{ textAlign: 'left', padding: 12, borderRadius: 12, cursor: 'pointer', color: '#fff',
            background: cli?.id === c.id ? '#262626' : 'transparent', border: cli?.id === c.id ? '1px solid #2DD4BF' : '1px solid transparent' }}>
            <strong>{c.yo ? `Yo (${c.nombre || 'sin nombre'})` : c.nombre || 'Sin nombre'}</strong><div style={{ fontSize: 12, color: '#A3A3A3' }}>{c.yo ? 'Tus propias sesiones' : (c.objetivos?.length ? c.objetivos.join(', ') : c.objetivo) || 'Sin objetivo'}</div>
          </button>
        ))}
        {clientes.length <= 1 && <span style={{ fontSize: 12, color: '#A3A3A3', marginTop: 8 }}>Todavía no tienes clientes. Cuando alguien se registre, te elige como entrenador en "Mis datos" y aparecerá aquí.</span>}
      </aside>

      <main style={{ flex: '999 1 640px', minWidth: 0 }} className="escritorio">
        {cli && <>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', gridColumn: '1/-1' }}>
          <div>
            <span className="peq" style={{ color: 'var(--turq-txt)', fontWeight: 600 }}>{(cli.nombre || '').toUpperCase()}{cli.objetivo ? ` · ${cli.objetivo.toUpperCase()}` : ''}</span>
            <h1 style={{ fontSize: 28 }}>{{ tests: 'Tests de valoración', antropo: 'Antropometría', progreso: 'Progreso', nutricion: 'Nutrición' }[pestana] || 'Nueva sesión'}</h1>
          </div>
          <Link href={`/informe?cliente=${cli.id}`} className="btn sec" style={{ textDecoration: 'none', padding: '9px 16px', fontSize: 14, width: 'auto', flex: '0 0 auto', marginBottom: 4 }}>Informe PDF ↗</Link>
          </div>
          <div className="pestanas" role="tablist">
            <button type="button" role="tab" aria-selected={pestana === 'sesiones'} className={pestana === 'sesiones' ? 'activo' : ''} onClick={() => setPestana('sesiones')}>Sesiones</button>
            <button type="button" role="tab" aria-selected={pestana === 'tests'} className={pestana === 'tests' ? 'activo' : ''} onClick={() => setPestana('tests')}>Tests de valoración</button>
            <button type="button" role="tab" aria-selected={pestana === 'antropo'} className={pestana === 'antropo' ? 'activo' : ''} onClick={() => setPestana('antropo')}>Antropometría</button>
            <button type="button" role="tab" aria-selected={pestana === 'progreso'} className={pestana === 'progreso' ? 'activo' : ''} onClick={() => setPestana('progreso')}>Progreso</button>
            <button type="button" role="tab" aria-selected={pestana === 'nutricion'} className={pestana === 'nutricion' ? 'activo' : ''} onClick={() => setPestana('nutricion')}>Nutrición</button>
          </div>
          <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
            <div className="dato"><span className="peq">Wellness medio (7 días)</span><b>{wMedia} / 25</b></div>
            <div className="dato"><span className="peq">Peso</span><b>{cli.peso_kg ? `${cli.peso_kg} kg` : '—'}</b></div>
            <div className="dato"><span className="peq">Lesiones activas</span><b>{lesiones.length}</b></div>
          </div>
          {avisosW.length > 0 && (
            <div className="aviso" style={{ background: '#FEF3C7', color: '#78350F' }}>
              <b>Wellness del {new Date(ultimoW.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })}:</b> {avisosW.join(' · ')}.
            </div>
          )}
          {lesiones.map((l) => (
            <div key={l.id} className="aviso" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span><b>{l.zona}{l.diagnostico ? ` · ${l.diagnostico}` : ''}</b> ({l.fase}, dolor {l.dolor}/10){l.restricciones.length ? `: ${l.restricciones.join(', ').toLowerCase()}.` : ''} La biblioteca oculta {ocultos} ejercicios contraindicados.</span>
              <button type="button" className="btn sec" style={{ alignSelf: 'flex-start', width: 'auto', padding: '10px 16px' }} onClick={() => setVerAnalisis((v) => ({ ...v, [l.id]: !v[l.id] }))}>{verAnalisis[l.id] ? 'Ocultar análisis' : 'Ver análisis y método de mejora'}</button>
              {verAnalisis[l.id] && <AnalisisLesion lesion={l} vista="entrenador" onTest={(t) => { setTestSel({ ...t }); setPestana('tests'); }} />}
              {pestana === 'sesiones' && <Recomendaciones lesion={l} onAnadir={(n) => setFilas((fs) => [...fs, { nombre: n, ejercicio_id: null, series: 3, reps: '10', intensidad: 'RPE 6', descanso: '1:00' }])} />}
            </div>
          ))}

          {pestana === 'antropo' && <PanelAntropometria usuario={cli} />}
          {pestana === 'progreso' && <PanelProgreso key={cli.id} usuario={cli} />}
          {pestana === 'nutricion' && <PanelNutricion key={cli.id} usuario={cli} vista="entrenador" onPerfil={(n) => { const x = { ...n, yo: cli.yo }; setCli(x); setClientes((cs) => cs.map((c) => (c.id === x.id ? x : c))); }} />}
          {pestana === 'tests' && <PanelTests usuario={cli} testInicial={testSel} onPerfil={async () => { const { data } = await supabase.from('profiles').select('*').eq('id', cli.id).single(); if (data) { const n = { ...data, yo: cli.yo }; setCli(n); setClientes((cs) => cs.map((c) => (c.id === n.id ? n : c))); } }} />}

          {pestana === 'sesiones' && <>
          <div className="cols">
            <section className="tarjeta" style={{ flex: '2 1 480px' }}>
              <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
                <label>Título<input value={ses.titulo} placeholder="Tren inferior" onChange={(e) => setSes({ ...ses, titulo: e.target.value })} /></label>
                <CampoFecha etiqueta="Fecha" value={ses.fecha} onChange={(v) => setSes({ ...ses, fecha: v })} />
                <CampoHora etiqueta="Hora" value={ses.hora} onChange={(v) => setSes({ ...ses, hora: v })} />
                <label>Tipo<select value={ses.tipo} onChange={(e) => setSes({ ...ses, tipo: e.target.value })}><option value="fuerza">Fuerza</option><option value="cardio">Cardio</option><option value="movilidad">Movilidad</option></select></label>
                {cardio && <label>Actividad<select value={ses.deporte} onChange={(e) => setSes({ ...ses, deporte: e.target.value })}>{DEPORTES.map((d) => <option key={d}>{d}</option>)}</select></label>}
                <label>Duración (min)<input type="number" value={ses.duracion_min} onChange={(e) => setSes({ ...ses, duracion_min: Number(e.target.value) })} /></label>
              </div>
              <label>Notas para el cliente<textarea rows={2} value={ses.notas} onChange={(e) => setSes({ ...ses, notas: e.target.value })} /></label>
              {cardio ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="peq" style={{ fontWeight: 600 }}>Plantillas rápidas</span>
                  <div className="chips">{PLANTILLAS.map((pl) => <button type="button" key={pl.nombre} className="chip" onClick={() => usarPlantilla(pl)}>{pl.nombre}</button>)}</div>
                  {ses.bloques.length > 0 && <TiraBloques bloques={ses.bloques} />}
                  {ses.bloques.map((b, i) => {
                    const z = zonasCli?.[b.zona - 1];
                    return (
                      <div key={i} className="bloque" style={{ '--zc': ZONAS_FC[b.zona - 1].color }}>
                        <label>Repeticiones<input inputMode="numeric" value={b.rep} onChange={(e) => editBloque(i, 'rep', e.target.value)} /></label>
                        <label>Minutos<input inputMode="decimal" value={b.min} onChange={(e) => editBloque(i, 'min', e.target.value)} /></label>
                        <label>Zona<select value={b.zona} onChange={(e) => editBloque(i, 'zona', e.target.value)}>{ZONAS_FC.map((x) => <option key={x.z} value={x.z}>Z{x.z}</option>)}</select></label>
                        <label>Recuperación (min)<input inputMode="decimal" disabled={Number(b.rep) < 2} value={Number(b.rep) < 2 ? '' : b.rec_min} onChange={(e) => editBloque(i, 'rec_min', e.target.value)} /></label>
                        <label>Zona recup.<select disabled={Number(b.rep) < 2} value={b.rec_zona} onChange={(e) => editBloque(i, 'rec_zona', e.target.value)}>{ZONAS_FC.slice(0, 3).map((x) => <option key={x.z} value={x.z}>Z{x.z}</option>)}</select></label>
                        <span className="fila quitar" style={{ gap: 4 }}>
                          <button type="button" className="chip" aria-label="Quitar bloque" onClick={() => ponBloques(ses.bloques.filter((_, j) => j !== i))}>✕</button>
                        </span>
                        <input className="nota" placeholder="Nota (opcional): calentamiento, cuesta, ritmo 5:00…" value={b.nota} onChange={(e) => editBloque(i, 'nota', e.target.value)} />
                        <span className="peq nota">{ZONAS_FC[b.zona - 1].nombre} · {minutosBloque(b)}′ en total{z ? ` · Z${b.zona} para ${cli.yo ? 'ti' : cli.nombre}: ${z.min}–${z.max} ppm` : ''}</span>
                      </div>
                    );
                  })}
                  <button type="button" className="btn sec" onClick={() => ponBloques([...ses.bloques, BLOQUE()])}>+ Añadir bloque</button>
                  {!zonasCli && <span className="peq">{cli.yo ? 'Tú no tienes' : `${cli.nombre} no tiene`} fecha de nacimiento ni FC máxima: la sesión se verá por zonas pero sin pulsaciones.</span>}
                </div>
              ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ minWidth: 620 }}>
                  <thead><tr><th style={{ width: '32%' }}>Ejercicio</th><th>Series</th><th>Reps</th><th>Intensidad</th><th>Descanso</th><th></th></tr></thead>
                  <tbody>
                    {filas.length === 0 && <tr><td colSpan={6} className="peq">Añade ejercicios desde la biblioteca.</td></tr>}
                    {filas.map((f, i) => (
                      <tr key={i}>
                        <td>{(() => { const ej = lib.find((x) => x.id === f.ejercicio_id); return ej
                          ? <button type="button" className="ej-mini" onClick={() => setFicha(ej)}><span style={{ width: 44, flex: 'none', borderRadius: 6, overflow: 'hidden' }}><ImagenEjercicio ejercicio={ej} alto={32} animar={false} /></span><strong>{f.nombre}</strong></button>
                          : <strong>{f.nombre}</strong>; })()}</td>
                        {['series', 'reps', 'intensidad', 'descanso'].map((k) => <td key={k}><input style={{ width: '100%' }} value={f[k]} onChange={(e) => editar(i, k, e.target.value)} /></td>)}
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button className="chip" aria-label="Subir" onClick={() => mover(i, -1)}>↑</button>{' '}
                          <button className="chip" aria-label="Bajar" onClick={() => mover(i, 1)}>↓</button>{' '}
                          <button className="chip" aria-label="Quitar" onClick={() => quitar(i)}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}
              {msg && <div className={msg.tipo}>{msg.txt}</div>}
              <button className="btn" onClick={asignar}>Asignar a {cli.nombre || 'cliente'}</button>
            </section>

            {cardio ? (
            <section className="tarjeta" style={{ flex: '1 1 280px' }}>
              <h2>Zonas de {cli.yo ? 'tu perfil' : cli.nombre}</h2>
              {zonasCli ? <TablaZonas zonas={zonasCli} /> : <span className="peq">Sin datos de pulso todavía.</span>}
              <span className="peq">Se calculan con la fecha de nacimiento y las pulsaciones de su perfil (Mis datos).</span>
            </section>
            ) : (
            <section className="tarjeta" style={{ flex: '1 1 280px' }}>
              <h2>Biblioteca de ejercicios</h2>
              <label>Buscar<input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="glúteo, press…" /></label>
              <select aria-label="Tipo de ejercicio" value={tipoLib} onChange={(e) => setTipoLib(e.target.value)}>
                <option value="todos">Todos los tipos</option>
                {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
              <select aria-label="Grupo muscular" value={grupoLib} onChange={(e) => setGrupoLib(e.target.value)}>
                <option value="todos">Todos los grupos musculares</option>
                {GRUPOS.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
              </select>
              {ocultos > 0 && <span className="peq">{ocultos} ocultos por las lesiones de {cli.nombre}</span>}
              <div style={{ maxHeight: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {visibles.map((e) => (
                  <div key={e.id} className="fila entre" style={{ padding: '8px 0', borderBottom: '1px solid var(--linea)', gap: 10 }}>
                    <button type="button" className="ej-mini" onClick={() => setFicha(e)} title="Ver en grande">
                      <span style={{ width: 64, flex: 'none', borderRadius: 8, overflow: 'hidden' }}><ImagenEjercicio ejercicio={e} alto={44} animar={false} /></span>
                      <span style={{ flex: 1, minWidth: 0 }}><strong style={{ fontSize: 14 }}>{e.nombre}</strong><div className="peq">{TIPO[e.tipo || 'otros']?.nombre}{e.grupo ? ` · ${e.grupo}` : ''} · <span style={{ color: 'var(--turq-txt)' }}>ver</span></div></span>
                    </button>
                    <button className="chip on" onClick={() => anadir(e)}>+ Añadir</button>
                  </div>
                ))}
              </div>
              <form onSubmit={crearEj} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: 14 }}>Nuevo ejercicio</strong>
                <input required placeholder="Nombre" value={nuevoEj.nombre} onChange={(e) => setNuevoEj({ ...nuevoEj, nombre: e.target.value })} />
                <select aria-label="Tipo" value={nuevoEj.tipo} onChange={(e) => setNuevoEj({ ...nuevoEj, tipo: e.target.value })}>
                  {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                </select>
                <input placeholder="Grupo muscular" value={nuevoEj.grupo} onChange={(e) => setNuevoEj({ ...nuevoEj, grupo: e.target.value })} />
                <input placeholder="Enlace de YouTube (no listado)" value={nuevoEj.video_url} onChange={(e) => setNuevoEj({ ...nuevoEj, video_url: e.target.value })} />
                <button className="btn sec">Guardar en la biblioteca</button>
              </form>
            </section>
            )}
          </div>

          <section className="tarjeta">
            <h2>Próximas sesiones de {cli.nombre}</h2>
            {proximas.length === 0 && <span className="peq">Ninguna todavía.</span>}
            {proximas.map((s) => <div key={s.id} className="fila entre" style={{ borderBottom: '1px solid var(--linea)', padding: '6px 0' }}><span>{new Date(s.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}{s.hora ? ` · ${s.hora.slice(0, 5)}` : ''} · <strong>{s.titulo}</strong> ({s.tipo})</span><span className="peq">{s.completada ? `Hecha · RPE ${s.rpe ?? '—'}` : 'Pendiente'}</span></div>)}
          </section>
          </>}
        </>}
      </main>
      <FichaEjercicio ejercicio={ficha} onCerrar={() => setFicha(null)} editable onCambio={(n) => setLib((l) => l.map((x) => (x.id === n.id ? n : x)))} />
    </div>
  );
}
