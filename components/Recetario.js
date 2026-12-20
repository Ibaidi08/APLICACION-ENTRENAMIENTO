'use client';
import { useMemo, useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import { momentoDeTipo } from '@/lib/dieta';
import { macrosEditados, objetivoTipo, valorar, diferencias, faltas, sugerencias, nombresAlimentos, valor100 } from '@/lib/recetas';

const r0 = (x) => Math.round(Number(x) || 0);
const r1 = (x) => String(Math.round((Number(x) || 0) * 10) / 10).replace('.', ',');
const num = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const copia = (x) => JSON.parse(JSON.stringify(x));
const COLOR_VAL = { cumple: ['#DCFCE7', '#166534'], 'cumple en kcal': ['#FEF3C7', '#92400E'], 'se desvia': ['#FEE2E2', '#991B1B'] };
const TIPOS_BASE = ['Comida principal', 'Merienda / desayuno', 'Cena'];
const nombreTipo = (t) => (/merienda|desayuno/i.test(t) ? 'Meriendas y desayunos' : /cena/i.test(t) ? 'Cenas' : /comida/i.test(t) ? 'Comidas' : t);
const CERO = { kcal: 0, prot: 0, grasa: 0, carb: 0 };

function Nota({ v }) {
  const cv = COLOR_VAL[norm(v)];
  return v && cv ? <span className="nivel" style={{ background: cv[0], color: cv[1], borderColor: cv[1] }}>{v}</span> : null;
}

function Comparacion({ m, o }) {
  if (!o) return null;
  return (
    <div className="rec-comp">
      {diferencias(m, o).map((x) => (
        <div key={x.k} className={x.ok ? 'ok' : 'mal'}>
          <span>{x.nombre}</span>
          <b>{x.k === 'kcal' ? r0(m.kcal) : r1(m[x.k])}<small> / {r0(o[x.k])} {x.u}</small></b>
          <span>{x.d > 0 ? '+' : x.d < 0 ? '−' : ''}{x.k === 'kcal' ? r0(Math.abs(x.d)) : r1(Math.abs(x.d))} {x.u}</span>
        </div>
      ))}
    </div>
  );
}

export default function Recetario({ usuario, dieta, fecha, comidas = [], onApuntado, onPersona, onPlan, onSubir, onQuitar }) {
  const plan = dieta.plan;
  const p = plan.persona || plan.personas[0];
  const tipos = [...new Set([...plan.recetas.map((r) => r.tipo), ...(plan.recetas.length ? [] : TIPOS_BASE)])];
  const [tipo, setTipo] = useState(tipos[0]);
  const [q, setQ] = useState('');
  const [abierta, setAbierta] = useState(null);
  const [orden, setOrden] = useState('pdf');
  const [msg, setMsg] = useState(null);
  const [ed, setEd] = useState(null); // { idx (null = nueva), nombre, ings, prep, manual }
  const [verSug, setVerSug] = useState(null);
  const [edObj, setEdObj] = useState(null);
  const listaAlimentos = useMemo(() => nombresAlimentos(plan), [plan]);

  const obj = plan.objetivos?.[p];
  const objT = objetivoTipo(plan, p, tipo);
  let lista = plan.recetas.map((r, idx) => ({ r, idx })).filter(({ r }) => r.tipo === tipo && r.macros[p] && (!q.trim() || norm(r.nombre + ' ' + (r.ingredientes[p] || []).map((i) => i.nombre).join(' ')).includes(norm(q.trim()))));
  if (orden === 'prot') lista = [...lista].sort((a, b) => b.r.macros[p].prot - a.r.macros[p].prot);
  if (orden === 'kcal') lista = [...lista].sort((a, b) => a.r.macros[p].kcal - b.r.macros[p].kcal);
  if (orden === 'cumple') { const o = { Cumple: 0, 'Cumple en kcal': 1, 'Se desvía': 2 }; lista = [...lista].sort((a, b) => (o[a.r.valoracion?.[p]] ?? 3) - (o[b.r.valoracion?.[p]] ?? 3)); }
  const apuntadas = new Set(comidas.map((c) => c.nombre));

  const originalDe = (r) => r?.original?.[p] || { ingredientes: r?.ingredientes?.[p] || [], macros: r?.macros?.[p] || CERO };
  const ingsLimpios = (e) => e.ings.filter((i) => i.nombre && num(i.cantidad) != null).map((i) => ({ ...i, cantidad: num(i.cantidad) }));
  const macrosEd = (e) => {
    if (e.manual) return { kcal: num(e.manual.kcal) || 0, prot: num(e.manual.prot) || 0, grasa: num(e.manual.grasa) || 0, carb: num(e.manual.carb) || 0 };
    const r = e.idx != null ? plan.recetas[e.idx] : null;
    return macrosEditados(r ? originalDe(r) : { ingredientes: [], macros: CERO }, ingsLimpios(e), plan);
  };

  const apuntar = async (r) => {
    const m = r.macros[p];
    const { error } = await supabase.from('comidas').insert({ usuario_id: usuario.id, fecha, momento: momentoDeTipo(r.tipo), nombre: r.nombre, gramos: null, kcal: m.kcal || 0, prot: m.prot || 0, carb: m.carb || 0, grasa: m.grasa || 0 });
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    setMsg({ tipo: 'aviso', txt: `«${r.nombre}» apuntada en ${momentoDeTipo(r.tipo).toLowerCase()}.` });
    onApuntado?.();
  };

  const abrirEditor = (idx) => {
    const r = idx != null ? plan.recetas[idx] : null;
    setEd({ idx, nombre: r?.nombre || '', ings: copia(r?.ingredientes?.[p]?.length ? r.ingredientes[p] : [{ nombre: '', cantidad: '', unidad: 'g', como: '' }]).map((i) => ({ ...i, cantidad: i.cantidad === '' ? '' : String(i.cantidad) })), prep: r?.preparacion || '', manual: r?.manual?.[p] ? { ...r.macros[p] } : null });
    setVerSug(null); setMsg(null);
  };

  const guardarEd = async () => {
    if (!ed.nombre.trim()) return setMsg({ tipo: 'error', txt: 'Ponle un nombre a la receta.' });
    const n = copia(plan);
    const ings = ed.ings.filter((i) => i.nombre.trim()).map((i) => ({ ...i, nombre: i.nombre.trim(), cantidad: num(i.cantidad) || 0 }));
    const m = macrosEd(ed);
    let r;
    if (ed.idx == null) { r = { nombre: ed.nombre.trim(), tipo, origen: 'propia', ingredientes: {}, macros: {}, valoracion: {}, alGusto: '', preparacion: '', nota: '' }; n.recetas.push(r); }
    else { r = n.recetas[ed.idx]; if (!r.original?.[p] && r.origen !== 'propia') (r.original ||= {})[p] = originalDe(plan.recetas[ed.idx]); }
    r.nombre = ed.nombre.trim(); r.preparacion = ed.prep;
    r.ingredientes[p] = ings; r.macros[p] = m;
    (r.manual ||= {})[p] = !!ed.manual;
    if (r.origen !== 'propia') (r.editada ||= {})[p] = true;
    const v = valorar(m, objetivoTipo(n, p, r.tipo)); if (v) (r.valoracion ||= {})[p] = v;
    await onPlan?.(n);
    setEd(null); setAbierta(r.nombre); setMsg({ tipo: 'aviso', txt: 'Receta guardada.' });
  };
  const borrar = async (idx) => { const n = copia(plan); n.recetas.splice(idx, 1); await onPlan?.(n); setEd(null); setAbierta(null); };
  const restaurar = async (idx) => {
    const n = copia(plan); const r = n.recetas[idx]; const o = r.original[p];
    r.ingredientes[p] = o.ingredientes; r.macros[p] = o.macros; delete r.original[p]; if (r.editada) delete r.editada[p]; if (r.manual) delete r.manual[p];
    r.valoracion[p] = valorar(o.macros, objetivoTipo(n, p, r.tipo)) || r.valoracion[p];
    await onPlan?.(n); setEd(null);
  };
  const clavesTipo = () => {
    const actuales = Object.keys(plan.objetivosComida?.[p] || {});
    return actuales.length ? actuales : TIPOS_BASE;
  };
  const guardarObj = async () => {
    const n = copia(plan); const f = (o) => ({ kcal: num(o.kcal) || 0, prot: num(o.prot) || 0, grasa: num(o.grasa) || 0, carb: num(o.carb) || 0 });
    (n.objetivos ||= {})[p] = f(edObj.dia);
    n.objetivosComida ||= {}; n.objetivosComida[p] = Object.fromEntries(Object.entries(edObj.tipos).map(([k, v]) => [k, f(v)]));
    await onPlan?.(n); setEdObj(null);
  };

  // ——— Editor ———
  const editor = () => {
    const m = macrosEd(ed);
    const r = ed.idx != null ? plan.recetas[ed.idx] : null;
    const o = objetivoTipo(plan, p, r?.tipo || tipo);
    const v = valorar(m, o);
    const sug = !ed.manual && verSug ? sugerencias(r ? originalDe(r) : { ingredientes: [], macros: CERO }, ingsLimpios(ed), plan, o) : [];
    const setIng = (k, campo, val) => setEd({ ...ed, ings: ed.ings.map((x, j) => (j === k ? { ...x, [campo]: val } : x)) });
    return (
      <div className="rec-editor">
        <label>Nombre de la receta<input value={ed.nombre} onChange={(e) => setEd({ ...ed, nombre: e.target.value })} placeholder="Ej.: Pollo al curry con arroz" /></label>
        <datalist id="rec-alimentos">{listaAlimentos.map((n) => <option key={n} value={n} />)}</datalist>
        <span className="peq" style={{ fontWeight: 600 }}>Ingredientes de {p}</span>
        {ed.ings.map((i, k) => {
          const conocido = !i.nombre || (i.unidad || 'g') === 'ud' || valor100(i.nombre, plan);
          return (
            <div key={k} className={`rec-ing ${conocido ? '' : 'sin'}`}>
              <input aria-label="Ingrediente" list="rec-alimentos" value={i.nombre} onChange={(e) => setIng(k, 'nombre', e.target.value)} placeholder="Ingrediente" />
              <input aria-label="Cantidad" inputMode="decimal" value={i.cantidad ?? ''} onChange={(e) => setIng(k, 'cantidad', e.target.value)} placeholder="0" />
              <select aria-label="Unidad" value={i.unidad || 'g'} onChange={(e) => setIng(k, 'unidad', e.target.value)}><option>g</option><option>ml</option><option>ud</option></select>
              <button type="button" className="nut-quitar" aria-label={`Quitar ${i.nombre}`} onClick={() => setEd({ ...ed, ings: ed.ings.filter((_, j) => j !== k) })}>✕</button>
            </div>
          );
        })}
        {!ed.manual && ed.ings.some((i) => i.nombre && (i.unidad || 'g') !== 'ud' && !valor100(i.nombre, plan)) && <span className="peq" style={{ color: '#9A3412' }}>Los ingredientes en naranja no están en la tabla y no suman: elige uno parecido de la lista o pon los macros a mano.</span>}
        <button type="button" className="enlace peq" style={{ alignSelf: 'flex-start' }} onClick={() => setEd({ ...ed, ings: [...ed.ings, { nombre: '', cantidad: '', unidad: 'g', como: '' }] })}>+ Ingrediente</button>

        <label style={{ flexDirection: 'row', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <input type="checkbox" style={{ minHeight: 0, width: 18, height: 18 }} checked={!!ed.manual} onChange={(e) => setEd({ ...ed, manual: e.target.checked ? { kcal: r0(m.kcal), prot: r1(m.prot), grasa: r1(m.grasa), carb: r1(m.carb) } : null })} />
          Poner los macros a mano (los que te da el nutricionista)
        </label>
        {ed.manual && (
          <div className="rejilla" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>
            {[['kcal', 'kcal'], ['prot', 'Prot. (g)'], ['carb', 'HC (g)'], ['grasa', 'Grasa (g)']].map(([k, t]) => <label key={k}>{t}<input inputMode="decimal" value={ed.manual[k] ?? ''} onChange={(e) => setEd({ ...ed, manual: { ...ed.manual, [k]: e.target.value } })} /></label>)}
          </div>
        )}

        <div className="fila entre" style={{ flexWrap: 'wrap', gap: 6 }}><strong style={{ fontSize: 14 }}>Así queda</strong>{v && <Nota v={v} />}</div>
        <Comparacion m={m} o={o} />
        {o && v && v !== 'Cumple' && <span className="peq rec-falta">{faltas(m, o).join(' · ')}.</span>}
        {o && v && v !== 'Cumple' && !ed.manual && (
          verSug ? (
            <div className="rec-sug">
              <strong style={{ fontSize: 13 }}>Para que cumpla:</strong>
              {sug.length ? sug.map((s, k) => (
                <div key={k}><span>{s.texto}</span><span className="peq">Quedaría en {r0(s.m.kcal)} kcal · {r1(s.m.prot)} P · {r1(s.m.carb)} HC · {r1(s.m.grasa)} G <Nota v={s.valoracion} /></span>
                  <button type="button" className="btn sec" onClick={() => { setEd({ ...ed, ings: s.ings.map((x) => ({ ...x, cantidad: String(x.cantidad) })) }); setVerSug(null); }}>Aplicar</button></div>
              )) : <span className="peq">No encuentro un ajuste sencillo con estos ingredientes.</span>}
            </div>
          ) : <button type="button" className="btn sec" onClick={() => setVerSug(true)}>¿Cómo hago que cumpla?</button>
        )}
        <label>Preparación<textarea rows={3} value={ed.prep} onChange={(e) => setEd({ ...ed, prep: e.target.value })} /></label>
        {msg?.tipo === 'error' && <div className="error">{msg.txt}</div>}
        <div className="fila" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn" style={{ flex: '1 1 140px' }} onClick={guardarEd}>Guardar receta</button>
          <button type="button" className="btn sec" style={{ flex: '1 1 100px' }} onClick={() => { setEd(null); if (abierta === '__nueva') setAbierta(null); }}>Cancelar</button>
        </div>
        {r && <div className="fila" style={{ gap: 14 }}>
          {r.original?.[p] && <button type="button" className="enlace peq" onClick={() => restaurar(ed.idx)}>Volver a la receta original</button>}
          <button type="button" className="enlace peq" style={{ color: '#991B1B' }} onClick={() => borrar(ed.idx)}>Borrar receta</button>
        </div>}
      </div>
    );
  };

  return (
    <section className="tarjeta">
      <div className="fila entre" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div><h2>{dieta.nombre || 'Recetario'}</h2><span className="peq">{plan.recetas.length} recetas · cantidades de {p}</span></div>
        <div className="fila" style={{ gap: 12 }}>
          <button type="button" className="enlace peq" onClick={onSubir}>Subir otro</button>
          <button type="button" className="enlace peq" style={{ color: '#991B1B' }} onClick={onQuitar}>Quitar</button>
        </div>
      </div>
      {plan.personas.length > 1 && (
        <div className="fila" style={{ gap: 8, flexWrap: 'wrap' }}><span className="peq">Cantidades de:</span>
          {plan.personas.map((x) => <button type="button" key={x} className={`chip ${x === p ? 'on' : ''}`} style={{ minHeight: 32 }} onClick={() => onPersona?.(x)}>{x}</button>)}</div>
      )}
      {edObj ? (
        <div className="an-bloque">
          <b>Objetivos de {p}</b>
          {[['Diario', edObj.dia, (v) => setEdObj({ ...edObj, dia: v })], ...Object.keys(edObj.tipos).map((k) => [k, edObj.tipos[k], (v) => setEdObj({ ...edObj, tipos: { ...edObj.tipos, [k]: v } })])].map(([t, o, set]) => (
            <div key={t}><span className="peq" style={{ fontWeight: 600 }}>{t}</span>
              <div className="rejilla" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>
                {[['kcal', 'kcal'], ['prot', 'P (g)'], ['carb', 'HC (g)'], ['grasa', 'G (g)']].map(([k, l]) => <label key={k}>{l}<input inputMode="decimal" value={o[k] ?? ''} onChange={(e) => set({ ...o, [k]: e.target.value })} /></label>)}
              </div></div>
          ))}
          <div className="fila" style={{ gap: 8 }}><button type="button" className="btn" style={{ flex: 1 }} onClick={guardarObj}>Guardar objetivos</button><button type="button" className="btn sec" style={{ flex: 1 }} onClick={() => setEdObj(null)}>Cancelar</button></div>
        </div>
      ) : (
        <div className="rec-obj"><span>Objetivo diario</span>{obj?.kcal ? <><b>{r0(obj.kcal)} kcal</b><span>{r0(obj.prot)} P · {r0(obj.carb)} HC · {r0(obj.grasa)} G</span></> : <span>sin objetivos</span>}
          <button type="button" className="enlace peq" style={{ marginLeft: 'auto', color: '#2DD4BF' }} onClick={() => setEdObj({ dia: { ...(obj || {}) }, tipos: Object.fromEntries(clavesTipo().map((k) => [k, { ...(plan.objetivosComida?.[p]?.[k] || {}) }])) })}>Editar</button></div>
      )}

      <div className="chips">
        {tipos.map((t) => <button type="button" key={t} className={`chip ${t === tipo ? 'on' : ''}`} aria-pressed={t === tipo} onClick={() => { setTipo(t); setAbierta(null); setEd(null); }}>{nombreTipo(t)} <span className="peq">({plan.recetas.filter((r) => r.tipo === t && r.macros[p]).length})</span></button>)}
      </div>
      {objT && <span className="peq">Objetivo para esta comida: <b>{r0(objT.kcal)} kcal · {r0(objT.prot)} P · {r0(objT.carb)} HC · {r0(objT.grasa)} G</b></span>}
      <div className="fila" style={{ gap: 8, flexWrap: 'wrap' }}>
        <input type="search" aria-label="Buscar receta" placeholder="Buscar: pasta, salmón, pollo…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: '1 1 200px', background: '#fff' }} />
        <select aria-label="Ordenar" value={orden} onChange={(e) => setOrden(e.target.value)} style={{ flex: '0 0 auto' }}>
          <option value="pdf">Orden del PDF</option><option value="cumple">Las que cumplen primero</option><option value="prot">Más proteína</option><option value="kcal">Menos calorías</option>
        </select>
        <button type="button" className="btn sec" style={{ flex: '0 0 auto' }} onClick={() => { setAbierta('__nueva'); abrirEditor(null); }}>+ Nueva receta</button>
      </div>
      {msg?.tipo === 'aviso' && <div className="aviso">{msg.txt}</div>}

      {abierta === '__nueva' && ed && ed.idx == null && <div className="rec abierta"><div className="rec-cuerpo" style={{ paddingTop: 12 }}><strong>Nueva receta · {nombreTipo(tipo).toLowerCase()}</strong>{editor()}</div></div>}

      <div className="rec-lista">
        {lista.map(({ r, idx }) => {
          const m = r.macros[p]; const v = r.valoracion?.[p]; const ab = abierta === r.nombre; const hecha = apuntadas.has(r.nombre);
          const o = objetivoTipo(plan, p, r.tipo);
          return (
            <div key={idx} className={`rec ${ab ? 'abierta' : ''}`}>
              <button type="button" className="rec-cab" aria-expanded={ab} onClick={() => { setAbierta(ab ? null : r.nombre); setEd(null); setVerSug(null); }}>
                <div className="rec-tit"><b>{r.nombre}</b>
                  <span className="peq rec-etq">{r.origen === 'propia' ? 'Receta propia' : r.origen && /nueva/i.test(r.origen) ? 'Receta nueva' : 'Del nutricionista'}{r.editada?.[p] ? ' · editada' : ''} {v && v !== '—' && <Nota v={v} />}{hecha && <span className="nivel">✓ Hoy</span>}</span></div>
                <div className="rec-mac"><b>{r0(m.kcal)}</b><span>kcal</span></div>
                <div className="rec-mini peq"><span>{r1(m.prot)} P</span><span>{r1(m.carb)} HC</span><span>{r1(m.grasa)} G</span></div>
              </button>
              {ab && (
                <div className="rec-cuerpo">
                  {ed && ed.idx === idx ? editor() : <>
                    {o && <><Comparacion m={m} o={o} />{v && v !== 'Cumple' && faltas(m, o).length > 0 && <span className="peq rec-falta">{faltas(m, o).join(' · ')}.</span>}</>}
                    {(r.ingredientes[p] || []).length > 0 && (
                      <table className="rec-tabla"><tbody>
                        {r.ingredientes[p].map((i, k) => <tr key={k}><td>{i.nombre}</td><td><b>{r1(i.cantidad)} {i.unidad}</b></td><td className="peq">{i.como}</td></tr>)}
                      </tbody></table>
                    )}
                    {r.alGusto && <span className="peq"><b>Al gusto:</b> {r.alGusto}</span>}
                    {r.preparacion && <div className="an-bloque peq"><b>Preparación y reparto</b>{r.preparacion}</div>}
                    {r.nota && <span className="peq"><b>Valoración del nutricionista:</b> {r.nota}</span>}
                    <div className="fila" style={{ gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="btn" style={{ flex: '2 1 200px' }} onClick={() => apuntar(r)}>Apuntar en {momentoDeTipo(r.tipo).toLowerCase()} · {fecha === hoyISO() ? 'hoy' : fecha.split('-').reverse().join('/')}</button>
                      <button type="button" className="btn sec" style={{ flex: '1 1 120px' }} onClick={() => { abrirEditor(idx); if (o && v && v !== 'Cumple') setVerSug(true); }}>{o && v && v !== 'Cumple' ? 'Editar y ajustar' : 'Editar'}</button>
                    </div>
                  </>}
                </div>
              )}
            </div>
          );
        })}
        {!lista.length && <span className="peq">{plan.recetas.length ? 'No hay recetas que coincidan.' : 'Aún no hay recetas. Añade la primera con «+ Nueva receta».'}</span>}
      </div>
    </section>
  );
}
