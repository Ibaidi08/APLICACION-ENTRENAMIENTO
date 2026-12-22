'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import { CampoFecha } from '@/components/CampoFecha';
import { CATEGORIAS, CAT, TESTS, TEST, valorNum, principalDe } from '@/lib/tests';
import { REF, nivelDe, videoTest, buscarVideo } from '@/lib/testsRef';
import { youtubeEmbed } from '@/lib/tiposEjercicio';

const Nivel = ({ n }) => (n ? <span className="nivel" style={{ background: `${n.color}22`, color: n.color === '#9CA3AF' ? 'var(--texto2)' : '#111', borderColor: n.color }}>{n.txt}</span> : null);

const fechaCorta = (f) => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: '2-digit' });

// Catálogo de tests + registro de resultados + evolución para un usuario.
export default function PanelTests({ usuario, testInicial, onPerfil }) {
  const [res, setRes] = useState([]);
  const [cat, setCat] = useState('todas');
  const [busca, setBusca] = useState('');
  const [sel, setSel] = useState(testInicial || null);
  const [form, setForm] = useState({ fecha: hoyISO(), datos: {}, notas: '' });
  const [msg, setMsg] = useState(null);
  const [guardado, setGuardado] = useState(null);
  const [verVideo, setVerVideo] = useState(false);

  const cargar = () => supabase.from('tests_resultados').select('*').eq('usuario_id', usuario.id).order('fecha', { ascending: false })
    .then(({ data, error }) => { if (error) setMsg({ tipo: 'error', txt: `No se pudieron cargar los resultados: ${error.message}. ¿Has ejecutado tests.sql en Supabase?` }); setRes(data || []); });
  useEffect(() => { if (usuario?.id) cargar(); }, [usuario?.id]);
  useEffect(() => { if (testInicial) elegir(testInicial); }, [testInicial]);

  const elegir = (t) => { setSel(t); setVerVideo(false); setForm({ fecha: hoyISO(), datos: {}, notas: '' }); setMsg(null); setGuardado(null); };
  const visibles = TESTS.filter((t) => (cat === 'todas' || t.cat === cat) && (t.nombre + ' ' + t.mide).toLowerCase().includes(busca.toLowerCase()));
  const hechos = useMemo(() => {
    const g = {};
    res.forEach((r) => { (g[r.test] ||= []).push(r); });
    return Object.entries(g).filter(([id]) => TEST[id]);
  }, [res]);

  const datosNum = Object.fromEntries(Object.entries(form.datos).map(([k, v]) => [k, valorNum(v)]).filter(([, v]) => v != null && !Number.isNaN(v)));
  const derivados = sel?.calc ? sel.calc(datosNum, usuario) : [];
  const nivelForm = sel ? nivelDe(sel.id, datosNum, usuario) : null;
  const ref = sel ? REF[sel.id] : null;
  const vid = sel ? youtubeEmbed(videoTest(sel)) : null;

  const guardar = async (e) => {
    e.preventDefault();
    if (!Object.keys(datosNum).length) return setMsg({ tipo: 'error', txt: 'Apunta al menos un valor.' });
    const { error } = await supabase.from('tests_resultados').insert({ usuario_id: usuario.id, fecha: form.fecha, test: sel.id, datos: datosNum, notas: form.notas || null });
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    // Los tests de pulso actualizan solos el perfil, para que las zonas de cardio cambien ya.
    const p = sel.zonas ? {
      ...(datosNum.fcmax ? { fc_max: Math.round(datosNum.fcmax) } : {}),
      ...(datosNum.fcreposo ? { fc_reposo: Math.round(datosNum.fcreposo) } : {}),
      ...(datosNum.fc_vt1 ? { fc_vt1: Math.round(datosNum.fc_vt1) } : {}),
      ...(datosNum.fc_vt2 ? { fc_vt2: Math.round(datosNum.fc_vt2) } : {}),
    } : {};
    if (Object.keys(p).length) {
      const r = await supabase.from('profiles').update(p).eq('id', usuario.id);
      if (r.error) { setMsg({ tipo: 'error', txt: `Resultado guardado, pero no se pudo actualizar el perfil: ${r.error.message}` }); setGuardado(datosNum); return cargar(); }
      setMsg({ tipo: 'aviso', txt: 'Resultado guardado. Las zonas de cardio ya usan estos pulsos.' }); cargar(); onPerfil?.();
      return;
    }
    setMsg({ tipo: 'aviso', txt: 'Resultado guardado.' }); setGuardado(datosNum); cargar();
  };
  const pulsos = guardado && sel?.zonas ? {
    ...(guardado.fcmax ? { fc_max: Math.round(guardado.fcmax) } : {}),
    ...(guardado.fcreposo ? { fc_reposo: Math.round(guardado.fcreposo) } : {}),
    ...(guardado.fc_vt1 ? { fc_vt1: Math.round(guardado.fc_vt1) } : {}),
    ...(guardado.fc_vt2 ? { fc_vt2: Math.round(guardado.fc_vt2) } : {}),
  } : null;
  const actualizarPerfil = async () => {
    const { error } = await supabase.from('profiles').update(pulsos).eq('id', usuario.id);
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    setMsg({ tipo: 'aviso', txt: 'Perfil actualizado: las zonas de cardio ya usan estos pulsos.' }); setGuardado(null); onPerfil?.();
  };
  const borrar = async (id) => { await supabase.from('tests_resultados').delete().eq('id', id); cargar(); };

  return (
    <div className="cols">
      <section className="tarjeta" style={{ flex: '1 1 320px' }}>
        <div className="fila entre"><h2>Tests de valoración</h2><span className="peq">{TESTS.length} tests</span></div>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: salto, VO₂, tobillo…" aria-label="Buscar test" />
        <div className="chips">
          <button type="button" className={`chip ${cat === 'todas' ? 'on' : ''}`} onClick={() => setCat('todas')}>Todos</button>
          {CATEGORIAS.map((c) => <button type="button" key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}><i className="punto" style={{ background: c.color }} />{c.nombre}</button>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 620, overflowY: 'auto' }}>
          {visibles.map((t) => {
            const n = res.filter((r) => r.test === t.id).length;
            return (
              <button type="button" key={t.id} className={`test-item ${sel?.id === t.id ? 'sel' : ''}`} style={{ '--tc': CAT[t.cat].color, textAlign: 'left', border: 0, cursor: 'pointer', font: 'inherit' }} onClick={() => elegir(t)}>
                <span className="fila entre" style={{ gap: 8 }}><strong style={{ fontSize: 14.5 }}>{t.nombre}</strong>{n > 0 && <span className="peq" style={{ whiteSpace: 'nowrap' }}>✓ {n}</span>}</span>
                <span className="peq">{CAT[t.cat].nombre} · {t.mide}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {sel ? (
          <form className="tarjeta" onSubmit={guardar}>
            <div className="fila entre"><span className="peq" style={{ color: CAT[sel.cat].color, fontWeight: 700 }}>{CAT[sel.cat].nombre.toUpperCase()}</span>
              <button type="button" className="icono-btn" aria-label="Cerrar" onClick={() => setSel(null)}>✕</button></div>
            <h2>{sel.nombre}</h2>
            <span className="peq"><b>Mide:</b> {sel.mide}</span>
            <div className="aviso peq"><b>Cómo se hace:</b> {sel.protocolo}</div>
            {vid ? (verVideo
              ? <iframe className="ej-video" src={vid} title={`Vídeo: ${sel.nombre}`} allow="encrypted-media; picture-in-picture" allowFullScreen />
              : <button type="button" className="btn sec" onClick={() => setVerVideo(true)}>▶ Ver vídeo de ejemplo</button>)
              : <a className="btn sec" href={buscarVideo(sel)} target="_blank" rel="noopener noreferrer">▶ Buscar vídeos de ejemplo en YouTube</a>}
            {ref?.ref?.length > 0 && (
              <div className="an-bloque">
                <strong>Valores de referencia</strong>
                <ul>{ref.ref.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
              <CampoFecha etiqueta="Fecha" value={form.fecha} onChange={(v) => setForm({ ...form, fecha: v })} />
              {sel.campos.map((c) => (
                <label key={c.k}>{c.label}{c.unidad ? ` (${c.unidad})` : ''}
                  <input inputMode="decimal" value={form.datos[c.k] ?? ''} onChange={(e) => setForm({ ...form, datos: { ...form.datos, [c.k]: e.target.value } })} /></label>
              ))}
            </div>
            <label>{sel.ejercicio ? 'Ejercicio y notas' : 'Notas'}<input value={form.notas} placeholder={sel.ejercicio ? 'Sentadilla trasera' : ''} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></label>
            {nivelForm && <span className="peq fila" style={{ gap: 8 }}>Lectura del resultado: <Nivel n={nivelForm} /></span>}
            {derivados.length > 0 && (
              <div className="an-bloque">
                {derivados.map((d) => <span key={d.label}><b>{d.label}:</b> {d.valor}{d.nota ? <span className="peq"> · {d.nota}</span> : null}</span>)}
              </div>
            )}
            {msg && <div className={msg.tipo}>{msg.txt}</div>}
            {pulsos && Object.keys(pulsos).length > 0 && (
              <button type="button" className="btn sec" onClick={actualizarPerfil}>
                Usar estos pulsos en el perfil{usuario.yo ? '' : ` de ${usuario.nombre}`} ({Object.entries(pulsos).map(([k, v]) => `${{ fc_max: 'FC máx', fc_reposo: 'reposo', fc_vt1: 'VT1', fc_vt2: 'VT2' }[k]} ${v}`).join(' · ')})
              </button>
            )}
            <button className="btn">Guardar resultado</button>
          </form>
        ) : (
          <section className="tarjeta"><span className="peq">Elige un test de la lista para ver cómo se hace y apuntar el resultado.</span>{msg && <div className={msg.tipo}>{msg.txt}</div>}</section>
        )}

        <section className="tarjeta">
          <h2>Resultados{usuario.yo ? '' : ` de ${usuario.nombre}`}</h2>
          {hechos.length === 0 && <span className="peq">Todavía no hay ningún test registrado.</span>}
          {hechos.map(([id, lista]) => {
            const t = TEST[id]; const [ult, ant] = lista; const pu = principalDe(ult); const pa = ant && principalDe(ant);
            const dif = pu && pa ? Number(pu.valor) - Number(pa.valor) : null;
            const bien = dif == null || dif === 0 ? null : (dif > 0) === (t.mejor === 'mas');
            const extra = t.calc ? t.calc(ult.datos || {}, usuario) : [];
            return (
              <div key={id} className="test-res">
                <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <button type="button" className="enlace" style={{ textAlign: 'left', fontWeight: 600 }} onClick={() => elegir(t)}>{t.nombre}</button>
                  <span className="peq">{fechaCorta(ult.fecha)}{ult.notas ? ` · ${ult.notas}` : ''}{lista.length > 1 ? ` · ${lista.length} registros` : ''}</span>
                  {extra.slice(0, 1).map((d) => <span key={d.label} className="peq">{d.label}: {d.valor}</span>)}
                  {lista.length > 1 && <span className="peq">Historial: {lista.slice(0, 5).map((r) => `${principalDe(r)?.valor ?? '—'} (${fechaCorta(r.fecha)})`).join(' · ')}</span>}
                </span>
                <span style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <b style={{ fontFamily: 'Space Grotesk', fontSize: 18 }}>{pu ? pu.valor : '—'}</b> <span className="peq">{pu?.unidad}</span>
                  {(() => { const n = nivelDe(id, ult.datos, usuario); return n && n.color !== '#9CA3AF' ? <div><Nivel n={n} /></div> : null; })()}
                  {dif != null && dif !== 0 && <div className="peq" style={{ color: bien ? '#15803D' : '#B91C1C', fontWeight: 700 }}>{dif > 0 ? '▲' : '▼'} {Math.abs(Math.round(dif * 10) / 10)} vs anterior</div>}
                  <div><button type="button" className="enlace peq" onClick={() => borrar(ult.id)}>Borrar último</button></div>
                </span>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
