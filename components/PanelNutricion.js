'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import { Barras } from '@/components/Graficas';
import { calcular } from '@/lib/antropometria';
import { ACTIVIDAD, OBJETIVO_NUT, MOMENTOS, COLOR_MACRO, NOMBRE_MACRO, ajustesDe, objetivoDia, sumar, deAlimento, kcalEntreno } from '@/lib/nutricion';
import { buscarAlimentos } from '@/lib/alimentos';
import MiDieta from '@/components/MiDieta';
import { objetivoDeDieta } from '@/lib/dieta';

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const mover = (f, n) => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
const fechaLarga = (f) => (f === hoyISO() ? 'Hoy' : f === mover(hoyISO(), -1) ? 'Ayer' : new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
const num = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
const r0 = (x) => Math.round(Number(x) || 0);
const momentoAhora = () => { const h = new Date().getHours(); return h < 11 ? 'Desayuno' : h < 13 ? 'Media mañana' : h < 16 ? 'Comida' : h < 19 ? 'Merienda' : 'Cena'; };
const C = 2 * Math.PI * 42;
const MANUAL0 = { nombre: '', kcal: '', prot: '', carb: '', grasa: '' };

export default function PanelNutricion({ usuario, vista = 'usuario', onPerfil }) {
  const ent = vista === 'entrenador';
  const [perfil, setPerfil] = useState(usuario);
  const [fecha, setFecha] = useState(hoyISO());
  const [comidas, setComidas] = useState([]);
  const [semana, setSemana] = useState({ comidas: [], ses: [] });
  const [grasa, setGrasa] = useState(null);
  const [recientes, setRecientes] = useState([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [gramos, setGramos] = useState('');
  const [momento, setMomento] = useState(momentoAhora());
  const [manual, setManual] = useState(false);
  const [m, setM] = useState(MANUAL0);
  const [aj, setAj] = useState(ajustesDe(usuario));
  const [msg, setMsg] = useState(null);
  const [msgAj, setMsgAj] = useState(null);
  const [dieta, setDieta] = useState(undefined);
  const [pest, setPest] = useState('registro');

  useEffect(() => { setPerfil(usuario); setAj(ajustesDe(usuario)); }, [usuario?.id]);

  const desde = mover(fecha, -6);
  const cargar = () => {
    if (!usuario?.id) return;
    Promise.all([
      supabase.from('comidas').select('*').eq('usuario_id', usuario.id).gte('fecha', desde).lte('fecha', fecha).order('creado'),
      supabase.from('sesiones').select('id, fecha, tipo, titulo, duracion_min, rpe, completada').eq('usuario_id', usuario.id).gte('fecha', desde).lte('fecha', fecha),
    ]).then(([c, s]) => {
      const cs = c.data || [];
      setSemana({ comidas: cs, ses: s.data || [] });
      setComidas(cs.filter((x) => x.fecha === fecha));
    });
  };
  useEffect(cargar, [usuario?.id, fecha]);
  useEffect(() => {
    if (!usuario?.id) return;
    supabase.from('tests_resultados').select('*').eq('usuario_id', usuario.id).like('test', 'antropo_%').order('fecha', { ascending: false }).limit(1)
      .then(({ data }) => { const r = data?.[0] && calcular(data[0].datos, usuario); setGrasa(r?.grasa ? Math.round(r.grasa * 10) / 10 : null); });
    supabase.from('dietas').select('*').eq('usuario_id', usuario.id).order('creado', { ascending: false }).limit(1)
      .then(({ data }) => setDieta(data?.[0] || null));
    supabase.from('comidas').select('nombre, gramos, kcal, prot, carb, grasa').eq('usuario_id', usuario.id).order('creado', { ascending: false }).limit(60)
      .then(({ data }) => {
        const vistos = new Set();
        setRecientes((data || []).filter((c) => c.gramos > 0 && !vistos.has(c.nombre) && vistos.add(c.nombre))
          .map((c) => ({ nombre: c.nombre, kcal: (c.kcal / c.gramos) * 100, p: (c.prot / c.gramos) * 100, c: (c.carb / c.gramos) * 100, g: (c.grasa / c.gramos) * 100, r: Number(c.gramos), grupo: 'Recientes' })));
      });
  }, [usuario?.id]);

  const sesDia = semana.ses.filter((s) => s.fecha === fecha);
  const objDieta = (f) => (aj.usar_dieta === false ? null : objetivoDeDieta(dieta?.plan, f));
  const conDieta = (o, f) => { const od = objDieta(f); return od ? { ...(o || { entreno: 0 }), ...od, deDieta: true } : o; };
  const obj = conDieta(objetivoDia({ ...perfil, nutricion: { ...perfil?.nutricion, ...aj } }, sesDia, grasa), fecha);
  const tot = sumar(comidas);
  const extra = useMemo(() => [...recientes, ...(dieta?.plan?.alimentos || [])], [recientes, dieta]);
  const resultados = useMemo(() => buscarAlimentos(q, extra), [q, extra]);
  const prev = sel ? deAlimento(sel, gramos) : null;

  const anadir = async (e) => {
    e.preventDefault();
    let fila;
    if (manual) {
      if (!m.nombre.trim() || !num(m.kcal)) return setMsg({ tipo: 'error', txt: 'Pon al menos el nombre y las calorías.' });
      fila = { nombre: m.nombre.trim(), gramos: null, kcal: num(m.kcal), prot: num(m.prot) || 0, carb: num(m.carb) || 0, grasa: num(m.grasa) || 0 };
    } else {
      if (!sel || !num(gramos)) return setMsg({ tipo: 'error', txt: 'Elige un alimento y los gramos.' });
      fila = { nombre: sel.nombre, gramos: num(gramos), ...prev };
    }
    const { error } = await supabase.from('comidas').insert({ usuario_id: usuario.id, fecha, momento, ...fila });
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    setMsg(null); setSel(null); setQ(''); setGramos(''); setM(MANUAL0); cargar();
  };
  const borrar = async (id) => { await supabase.from('comidas').delete().eq('id', id); cargar(); };

  const guardarAjustes = async (cambio = {}) => {
    const a2 = { ...aj, ...cambio }; setAj(a2);
    const nutricion = { usar_dieta: a2.usar_dieta, actividad: a2.actividad, objetivo: a2.objetivo, proteina: num(a2.proteina), kcal_manual: num(a2.kcal_manual), prot_manual: num(a2.prot_manual), notas: a2.notas || '' };
    if (!ent) { nutricion.kcal_manual = perfil?.nutricion?.kcal_manual || null; nutricion.prot_manual = perfil?.nutricion?.prot_manual || null; nutricion.notas = perfil?.nutricion?.notas || ''; }
    const { error } = await supabase.from('profiles').update({ nutricion }).eq('id', usuario.id);
    if (error) return setMsgAj({ tipo: 'error', txt: error.message });
    const n = { ...perfil, nutricion }; setPerfil(n); onPerfil?.(n);
    setMsgAj({ tipo: 'aviso', txt: 'Guardado.' });
  };

  // Últimos 7 días
  const dias = Array.from({ length: 7 }, (_, i) => mover(fecha, i - 6));
  const barras = dias.map((d) => {
    const t = sumar(semana.comidas.filter((c) => c.fecha === d));
    const o = conDieta(objetivoDia({ ...perfil, nutricion: { ...perfil?.nutricion, ...aj } }, semana.ses.filter((s) => s.fecha === d), grasa), d);
    return {
      x: new Date(d + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }).replace('.', ''),
      titulo: `${new Date(d + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}${o ? ` · objetivo ${o.kcal} kcal` : ''}`,
      partes: ['prot', 'carb', 'grasa'].map((k) => ({ nombre: NOMBRE_MACRO[k], color: COLOR_MACRO[k], v: Math.round(t[k] * (k === 'grasa' ? 9 : 4)) })),
    };
  });
  const diasConDatos = dias.filter((d) => d !== hoyISO() && semana.comidas.some((c) => c.fecha === d));
  const media = diasConDatos.length ? Math.round(diasConDatos.reduce((a, d) => a + sumar(semana.comidas.filter((c) => c.fecha === d)).kcal, 0) / diasConDatos.length) : null;

  const pct = obj ? Math.min(100, (tot.kcal / obj.kcal) * 100) : 0;
  const pasado = obj && tot.kcal > obj.kcal * 1.05;
  const nombreSesiones = sesDia.map((s) => s.titulo || s.tipo).join(' y ');
  const pautaEnt = perfil?.nutricion;

  return (
    <>
      <section className="hero nut-hero">
        <div className="fila entre" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div className="fila" style={{ gap: 6 }}>
            <button type="button" className="nut-flecha" aria-label="Día anterior" onClick={() => setFecha(mover(fecha, -1))}>‹</button>
            <strong style={{ textTransform: 'capitalize', minWidth: 90, textAlign: 'center' }}>{fechaLarga(fecha)}</strong>
            <button type="button" className="nut-flecha" aria-label="Día siguiente" disabled={fecha >= hoyISO()} onClick={() => setFecha(mover(fecha, 1))}>›</button>
          </div>
          <span className="nut-tipo-dia">{obj?.deDieta ? 'Objetivo de tu nutricionista' : obj?.entreno ? `Día de entreno · ${nombreSesiones} (+${obj.entreno} kcal)` : 'Día de descanso'}</span>
        </div>
        {obj ? (
          <div className="nut-resumen">
            <div className="nut-anillo">
              <svg width="128" height="128" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#262626" strokeWidth="9" />
                <circle cx="50" cy="50" r="42" fill="none" stroke={pasado ? '#FB923C' : '#2DD4BF'} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(C * pct) / 100} ${C}`} transform="rotate(-90 50 50)" />
              </svg>
              <div><b>{r0(tot.kcal)}</b><span>de {obj.kcal} kcal</span></div>
            </div>
            <div className="nut-macros">
              {['prot', 'carb', 'grasa'].map((k) => (
                <div key={k}>
                  <div className="fila entre"><span>{NOMBRE_MACRO[k]}</span><span><b>{r0(tot[k])}</b> / {obj[k]} g</span></div>
                  <div className="nut-barra"><i style={{ width: `${Math.min(100, (tot[k] / obj[k]) * 100)}%`, background: COLOR_MACRO[k] }} /></div>
                </div>
              ))}
              <span className="peq" style={{ color: '#A3A3A3' }}>{pasado ? `Te has pasado ${r0(tot.kcal - obj.kcal)} kcal.` : `Te quedan ${Math.max(0, r0(obj.kcal - tot.kcal))} kcal y ${Math.max(0, r0(obj.prot - tot.prot))} g de proteína.`}</span>
            </div>
          </div>
        ) : (
          <span style={{ color: '#CCFBF1' }}>{ent ? 'Al cliente le falta' : 'Te falta'} el peso, la altura o la fecha de nacimiento en Mis datos para calcular las calorías.</span>
        )}
      </section>

      {!ent && pautaEnt?.notas && <div className="aviso"><b>Pauta de tu entrenador:</b> {pautaEnt.notas}</div>}

      <div className="pestanas" role="tablist" style={{ alignSelf: 'flex-start', justifySelf: 'start', gridColumn: '1/-1' }}>
        <button type="button" role="tab" aria-selected={pest === 'registro'} className={pest === 'registro' ? 'activo' : ''} onClick={() => setPest('registro')}>Registro del día</button>
        <button type="button" role="tab" aria-selected={pest === 'dieta'} className={pest === 'dieta' ? 'activo' : ''} onClick={() => setPest('dieta')}>{dieta?.plan?.tipo === 'recetario' ? 'Mis recetas' : 'Mi dieta'}</button>
      </div>

      {pest === 'dieta' && dieta !== undefined && (
        <div className="cols"><div style={{ flex: '1 1 100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}><MiDieta key={dieta?.id || 'nueva'} usuario={usuario} dieta={dieta} fecha={fecha} comidas={comidas} vista={vista} onCambio={setDieta} onApuntado={cargar} /></div></div>
      )}

      {pest === 'registro' && <div className="cols">
        <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <form className="tarjeta" onSubmit={anadir}>
            <div className="fila entre"><h2>Añadir comida</h2>
              <button type="button" className="enlace" onClick={() => { setManual(!manual); setMsg(null); }}>{manual ? 'Buscar en la lista' : 'Meter a mano'}</button></div>
            <div className="chips">{MOMENTOS.map((x) => <button type="button" key={x} className={`chip ${momento === x ? 'on' : ''}`} aria-pressed={momento === x} onClick={() => setMomento(x)}>{x}</button>)}</div>
            {manual ? (
              <>
                <label>Qué has comido<input value={m.nombre} onChange={(e) => setM({ ...m, nombre: e.target.value })} placeholder="Ej.: menú del día, bocadillo…" /></label>
                <div className="rejilla" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>
                  {[['kcal', 'kcal'], ['prot', 'Prot. (g)'], ['carb', 'HC (g)'], ['grasa', 'Grasa (g)']].map(([k, t]) => <label key={k}>{t}<input inputMode="decimal" value={m[k]} onChange={(e) => setM({ ...m, [k]: e.target.value })} /></label>)}
                </div>
                <span className="peq">Los valores vienen en la etiqueta del envase o en apps como el escáner del súper. Si no los sabes, pon solo las calorías aproximadas.</span>
              </>
            ) : (
              <>
                <div className="nut-busca">
                  <input type="search" aria-label="Buscar alimento" placeholder="Busca: pollo, arroz, plátano…" value={sel ? sel.nombre : q} onChange={(e) => { setSel(null); setQ(e.target.value); }} />
                  {!sel && resultados.length > 0 && (
                    <div className="nut-lista" role="listbox">
                      {resultados.map((a) => (
                        <button type="button" role="option" key={a.grupo + a.nombre} onClick={() => { setSel(a); setGramos(String(Math.round(a.r))); }}>
                          <span>{a.nombre}{a.grupo === 'Recientes' && <span className="nivel" style={{ marginLeft: 6, fontSize: 10 }}>Reciente</span>}</span>
                          <span className="peq">{r0(a.kcal)} kcal/100 g</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {!sel && q.trim() && !resultados.length && <span className="peq">No está en la lista. Usa «Meter a mano».</span>}
                </div>
                {sel && (
                  <>
                    <div className="fila" style={{ alignItems: 'flex-end', gap: 10 }}>
                       <label style={{ flex: 'none', width: 110 }}>Gramos<input style={{ width: '100%' }} inputMode="decimal" value={gramos} onChange={(e) => setGramos(e.target.value)} autoFocus /></label>
                      <div className="chips">
                        {[0.5, 1, 1.5, 2].map((f) => <button type="button" key={f} className={`chip ${num(gramos) === Math.round(sel.r * f) ? 'on' : ''}`} onClick={() => setGramos(String(Math.round(sel.r * f)))}>{f === 1 ? `1 ración${sel.u ? ` (${sel.u})` : ''}` : `${String(f).replace('.', ',')}×`}</button>)}
                      </div>
                    </div>
                    <div className="nut-prev"><b>{prev.kcal} kcal</b><span style={{ color: COLOR_MACRO.prot }}>■</span> {prev.prot} g prot. <span style={{ color: COLOR_MACRO.carb }}>■</span> {prev.carb} g HC <span style={{ color: COLOR_MACRO.grasa }}>■</span> {prev.grasa} g grasa</div>
                  </>
                )}
              </>
            )}
            {msg && <div className={msg.tipo}>{msg.txt}</div>}
            <button className="btn">Añadir a {momento.toLowerCase()}</button>
          </form>

          <section className="tarjeta">
            <h2>Comidas · {fechaLarga(fecha).toLowerCase()}</h2>
            {!comidas.length && <span className="peq">Aún no hay nada apuntado este día.</span>}
            {MOMENTOS.filter((x) => comidas.some((c) => c.momento === x)).map((x) => {
              const cs = comidas.filter((c) => c.momento === x);
              return (
                <div key={x} className="nut-momento">
                  <div className="fila entre"><strong>{x}</strong><span className="peq">{r0(sumar(cs).kcal)} kcal</span></div>
                  {cs.map((c) => (
                    <div key={c.id} className="nut-comida">
                      <div><span>{c.nombre}</span><span className="peq">{c.gramos ? `${r0(c.gramos)} g · ` : ''}{r0(c.prot)} P · {r0(c.carb)} HC · {r0(c.grasa)} G</span></div>
                      <b>{r0(c.kcal)}</b>
                      <button type="button" className="nut-quitar" aria-label={`Quitar ${c.nombre}`} onClick={() => borrar(c.id)}>✕</button>
                    </div>
                  ))}
                </div>
              );
            })}
          </section>
        </div>

        <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="tarjeta">
            <div className="fila entre"><h2>Últimos 7 días</h2>{media != null && <span className="peq">Media: <b>{media} kcal</b> ({diasConDatos.length} {diasConDatos.length === 1 ? 'día' : 'días'}, sin contar hoy)</span>}</div>
            <Barras datos={barras} unidad="kcal" alto={170} leyenda={['prot', 'carb', 'grasa'].map((k) => ({ nombre: NOMBRE_MACRO[k], color: COLOR_MACRO[k] }))} />
          </section>

          <section className="tarjeta">
            <h2>{ent ? 'Pauta nutricional' : 'Tu objetivo'}</h2>
            <label>Actividad en el día a día (sin contar el entreno)
              <select value={aj.actividad} onChange={(e) => { setAj({ ...aj, actividad: e.target.value }); setMsgAj(null); }}>{ACTIVIDAD.map((a) => <option key={a.id} value={a.id}>{a.nombre}: {a.txt}</option>)}</select>
            </label>
            <span className="peq" style={{ fontWeight: 600 }}>Objetivo</span>
            <div className="chips">{OBJETIVO_NUT.map((o) => <button type="button" key={o.id} title={o.txt} className={`chip ${aj.objetivo === o.id ? 'on' : ''}`} aria-pressed={aj.objetivo === o.id} onClick={() => { setAj({ ...aj, objetivo: o.id, proteina: o.prot }); setMsgAj(null); }}>{o.nombre}</button>)}</div>
            <span className="peq">{OBJETIVO_NUT.find((o) => o.id === aj.objetivo)?.txt}</span>
            <span className="peq" style={{ fontWeight: 600 }}>Proteína: {String(aj.proteina).replace('.', ',')} g por kg de peso</span>
            <div className="chips">{[1.4, 1.6, 1.8, 2, 2.2].map((p) => <button type="button" key={p} className={`chip ${Number(aj.proteina) === p ? 'on' : ''}`} onClick={() => { setAj({ ...aj, proteina: p }); setMsgAj(null); }}>{String(p).replace('.', ',')}</button>)}</div>
            {ent && (
              <div className="an-bloque">
                <strong style={{ fontSize: 14 }}>Pautar a mano (opcional)</strong>
                <span className="peq">Si lo rellenas, manda sobre el cálculo. En días de entreno se suma la mitad del gasto de la sesión.</span>
                <div className="rejilla" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
                  <label>kcal base<input inputMode="numeric" value={aj.kcal_manual ?? ''} onChange={(e) => setAj({ ...aj, kcal_manual: e.target.value })} placeholder="Automático" /></label>
                  <label>Proteína (g/día)<input inputMode="numeric" value={aj.prot_manual ?? ''} onChange={(e) => setAj({ ...aj, prot_manual: e.target.value })} placeholder="Automático" /></label>
                </div>
                <label>Nota para el cliente<textarea rows={3} value={aj.notas} onChange={(e) => setAj({ ...aj, notas: e.target.value })} placeholder="Ej.: prioriza hidratos antes y después de entrenar, 2 L de agua al día…" /></label>
              </div>
            )}
            {!ent && obj?.manual && <span className="aviso peq">Tu entrenador ha fijado tus calorías en {aj.kcal_manual} kcal{aj.prot_manual ? ` y ${aj.prot_manual} g de proteína` : ''}.</span>}
            {msgAj && <div className={msgAj.tipo}>{msgAj.txt}</div>}
            <button type="button" className="btn" onClick={() => guardarAjustes()}>Guardar</button>
          </section>

          {obj?.deDieta && (
            <section className="tarjeta">
              <h2>Objetivo de tu nutricionista</h2>
              <span className="peq">Se usan los objetivos de {dieta.plan.tipo === 'recetario' ? 'tu recetario' : 'tu dieta'} ({obj.kcal} kcal · {obj.prot} g de proteína · {obj.carb} g de hidratos · {obj.grasa} g de grasa) en lugar del cálculo automático.</span>
              <button type="button" className="enlace" onClick={() => guardarAjustes({ usar_dieta: false })}>Usar el cálculo automático</button>
            </section>
          )}
          {obj && !obj.deDieta && (
            <section className="tarjeta">
              <h2>Cómo se calcula</h2>
              {dieta && aj.usar_dieta === false && <button type="button" className="enlace" style={{ alignSelf: 'flex-start' }} onClick={() => guardarAjustes({ usar_dieta: true })}>Usar los objetivos de tu nutricionista</button>}
              <div className="nut-calc">
                <span>Metabolismo basal <i>{obj.metodoBasal}</i></span><b>{obj.basal} kcal</b>
                <span>× Actividad diaria <i>{obj.actividad.nombre.toLowerCase()}</i></span><b>× {String(obj.factor).replace('.', ',')}</b>
                <span>+ Entreno del día <i>{sesDia.length ? sesDia.map((s) => `${s.titulo || s.tipo} ${kcalEntreno(s, Number(perfil.peso_kg))} kcal`).join(', ') : 'descanso'}</i></span><b>+ {obj.entreno} kcal</b>
                <span>= Mantenimiento</span><b>{obj.mantenimiento} kcal</b>
                {obj.manual
                  ? <><span>Pautado por el entrenador</span><b>{obj.kcal} kcal</b></>
                  : <><span>{obj.ajuste ? `${obj.ajuste > 0 ? '+' : '−'} ${Math.abs(obj.ajuste * 100)} % por objetivo` : 'Objetivo: mantener'} <i>{obj.objetivo.nombre.toLowerCase()}</i></span><b>{obj.kcal} kcal</b></>}
              </div>
              <span className="peq"><b>Macros:</b> proteína {obj.ajustes.prot_manual ? 'pautada' : `${String(obj.ajustes.proteina).replace('.', ',')} g/kg`} ({obj.prot} g), grasa mínimo 0,8 g/kg o el 25 % de las kcal ({obj.grasa} g) y el resto hidratos ({obj.carb} g), que suben los días de entreno.</span>
              <span className="peq">El gasto del entreno se estima con METs según el tipo de sesión, la duración y el RPE. {grasa ? `Se usa tu % graso de la última antropometría (${String(grasa).replace('.', ',')} %).` : 'Si haces una antropometría con % graso, el basal se calcula con más precisión.'} Es una referencia: lo que manda es cómo evoluciona el peso en 2–3 semanas.</span>
            </section>
          )}
        </div>
      </div>}
    </>
  );
}
