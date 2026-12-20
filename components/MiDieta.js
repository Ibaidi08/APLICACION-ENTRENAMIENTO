'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ALIMENTOS } from '@/lib/alimentos';
import { MOMENTOS, sumar } from '@/lib/nutricion';
import { leerDieta, leerRecetario, esRecetario, textoDePdf, recalcular, diaDeDieta, totalComida, totalDia, ORDEN_MOMENTOS } from '@/lib/dieta';
import Recetario from '@/components/Recetario';

const r0 = (x) => Math.round(Number(x) || 0);
const num = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
const macros = (t) => `${r0(t.kcal)} kcal · ${r0(t.prot)} P · ${r0(t.carb)} HC · ${r0(t.grasa)} G`;
const momentoRegistro = (m) => (MOMENTOS.includes(m) ? m : 'Otro');
const copia = (x) => JSON.parse(JSON.stringify(x));
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

export default function MiDieta({ usuario, dieta, fecha, comidas = [], onCambio, onApuntado, vista = 'usuario' }) {
  const [modo, setModo] = useState(dieta ? 'ver' : 'importar');
  const [texto, setTexto] = useState('');
  const [borrador, setBorrador] = useState(null);
  const [nombre, setNombre] = useState('');
  const [diaSel, setDiaSel] = useState(0);
  const [opc, setOpc] = useState({});
  const [msg, setMsg] = useState(null);
  const [cargando, setCargando] = useState(false);

  const leer = (t, origen) => {
    if (esRecetario(t)) {
      const rec = leerRecetario(t);
      if (!rec.recetas.length) return setMsg({ tipo: 'error', txt: 'Parece un recetario, pero no he podido leer las recetas.' });
      const yo = rec.personas.find((p) => norm(p) === norm((usuario.nombre || '').split(' ')[0])) || rec.personas[0];
      setMsg(null); setBorrador({ ...rec, persona: yo }); setNombre((origen || 'Recetario').replace(/^[0-9a-f]{6,}-/i, '').replace(/[_-]+/g, ' ').trim()); setModo('revisar'); return;
    }
    const plan = leerDieta(t);
    if (!plan.dias.length) return setMsg({ tipo: 'error', txt: 'No he encontrado comidas (desayuno, comida, cena…). Si el PDF es una foto escaneada no tiene texto: copia el texto y pégalo abajo.' });
    setMsg(null); setBorrador(plan); setNombre(origen || 'Mi dieta'); setDiaSel(0); setModo('revisar');
  };
  const subirPdf = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setCargando(true); setMsg(null);
    try {
      const t = await textoDePdf(f);
      setTexto(t);
      if (t.replace(/\s/g, '').length < 30) setMsg({ tipo: 'error', txt: 'Este PDF no tiene texto (parece una foto escaneada). Copia el texto de la dieta y pégalo abajo.' });
      else leer(t, f.name.replace(/\.pdf$/i, '').replace(/^[0-9a-f]{6,}-/i, '').replace(/[_-]+/g, ' ').trim());
    } catch (err) { setMsg({ tipo: 'error', txt: 'No he podido abrir el PDF: ' + err.message }); }
    setCargando(false);
  };

  // Edición del borrador
  const cambiar = (fn) => setBorrador((b) => { const n = copia(b); fn(n); return n; });
  const editarAl = (di, ci, oi, ai, campo, valor) => cambiar((b) => {
    const al = b.dias[di].comidas[ci].opciones[oi].alimentos[ai];
    if (campo === 'gramos') al.gramos = num(valor);
    else if (campo === 'ref') al.ref = ALIMENTOS.some((a) => a.nombre === valor) ? valor : null;
    else if (campo === 'kcal') al.kcal = num(valor) || 0;
    else al[campo] = valor;
    delete al.estimado;
    if (campo === 'gramos' || campo === 'ref') Object.assign(al, recalcular(al));
  });

  const guardar = async () => {
    const plan = borrador.tipo === 'recetario' ? borrador : { ...borrador, dias: borrador.dias.map((d) => ({ ...d, comidas: d.comidas.map((c) => ({ ...c, opciones: c.opciones.filter((o) => o.alimentos.length) })).filter((c) => c.opciones.length) })).filter((d) => d.comidas.length) };
    const fila = { usuario_id: usuario.id, nombre: nombre || 'Mi dieta', plan, texto: texto || null };
    const { data, error } = dieta?.id && modo === 'revisar' && borrador.editando
      ? await supabase.from('dietas').update(fila).eq('id', dieta.id).select().single()
      : await supabase.from('dietas').insert(fila).select().single();
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    onCambio?.(data || { ...fila, id: dieta?.id }); setBorrador(null); setModo('ver'); setMsg({ tipo: 'aviso', txt: 'Dieta guardada.' });
  };
  const quitar = async () => {
    await supabase.from('dietas').delete().eq('usuario_id', usuario.id);
    onCambio?.(null); setModo('importar'); setMsg(null);
  };

  const apuntar = async (c, i) => {
    const o = c.opciones[i] || c.opciones[0];
    const filas = o.alimentos.map((a) => ({ usuario_id: usuario.id, fecha, momento: momentoRegistro(c.momento), nombre: a.nombre, gramos: a.gramos, kcal: a.kcal || 0, prot: a.prot || 0, carb: a.carb || 0, grasa: a.grasa || 0 }));
    const { error } = await supabase.from('comidas').insert(filas);
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    onApuntado?.();
  };

  // ——— Importar ———
  if (modo === 'importar') return (
    <section className="tarjeta">
      <h2>{vista === 'entrenador' ? 'Dieta del nutricionista' : 'Importar la dieta de tu nutricionista'}</h2>
      <span className="peq">Sube el PDF y la app detecta los días, las comidas, las opciones, los alimentos y los gramos, y calcula las calorías y los macros. Antes de guardar puedes revisarlo y corregirlo.</span>
      <label className="dieta-subir">
        <input type="file" accept="application/pdf,.pdf" onChange={subirPdf} disabled={cargando} />
        <b>{cargando ? 'Leyendo el PDF…' : 'Elegir PDF'}</b>
        <span className="peq">El PDF se lee en tu dispositivo: no se sube a ningún sitio.</span>
      </label>
      <details>
        <summary className="peq" style={{ cursor: 'pointer', fontWeight: 600 }}>O pega el texto de la dieta</summary>
        <textarea rows={8} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={'DESAYUNO\n80 g copos de avena\n250 ml leche\n1 plátano\nCOMIDA\n…'} style={{ width: '100%', marginTop: 8 }} />
        <button type="button" className="btn sec" style={{ marginTop: 8 }} onClick={() => leer(texto, 'Mi dieta')} disabled={!texto.trim()}>Leer texto</button>
      </details>
      {msg && <div className={msg.tipo}>{msg.txt}</div>}
      <button type="button" className="btn sec" onClick={async () => {
        const yo = (usuario.nombre || 'Yo').split(' ')[0];
        const plan = { tipo: 'recetario', personas: [yo], persona: yo, objetivos: {}, objetivosComida: {}, recetas: [], alimentos: dieta?.plan?.alimentos || [] };
        const { data, error } = await supabase.from('dietas').insert({ usuario_id: usuario.id, nombre: 'Mis recetas', plan }).select().single();
        if (error) return setMsg({ tipo: 'error', txt: error.message });
        onCambio?.(data); setModo('ver');
      }}>No tengo PDF: crear mis recetas a mano</button>
      {dieta && <button type="button" className="enlace" onClick={() => setModo('ver')}>Cancelar y volver a mi dieta</button>}
    </section>
  );

  // ——— Revisar un recetario ———
  if (modo === 'revisar' && borrador?.tipo === 'recetario') {
    const b = borrador, p = b.persona;
    const tipos = [...new Set(b.recetas.map((r) => r.tipo))];
    const o = b.objetivos[p];
    return (
      <section className="tarjeta">
        <h2>He leído tu recetario</h2>
        <div className="aviso peq">{b.recetas.length} recetas: {tipos.map((t) => `${b.recetas.filter((r) => r.tipo === t).length} de ${t.toLowerCase()}`).join(', ')}. {b.alimentos.length ? `También ${b.alimentos.length} alimentos con sus valores, que podrás buscar al apuntar comidas.` : ''}</div>
        <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
        {b.personas.length > 1 && <>
          <span className="peq" style={{ fontWeight: 600 }}>El recetario trae cantidades para varias personas. ¿Cuál {vista === 'entrenador' ? 'es el cliente' : 'eres tú'}?</span>
          <div className="chips">{b.personas.map((x) => <button type="button" key={x} className={`chip ${x === p ? 'on' : ''}`} aria-pressed={x === p} onClick={() => setBorrador({ ...b, persona: x })}>{x}</button>)}</div>
        </>}
        {o && <div className="an-bloque"><b>Objetivo diario de {p}</b><span>{macros(o)}</span><span className="peq">Pasará a ser tu objetivo en Nutrición en lugar del cálculo automático.</span></div>}
        <div className="dieta-muestra">
          {b.recetas.filter((r) => r.macros[p]).slice(0, 4).map((r) => <div key={r.nombre}><span>{r.nombre}</span><span className="peq">{r.tipo} · {macros(r.macros[p])}</span></div>)}
          {b.recetas.length > 4 && <span className="peq">… y {b.recetas.length - 4} más.</span>}
        </div>
        {msg && <div className={msg.tipo}>{msg.txt}</div>}
        <div className="fila" style={{ gap: 10 }}>
          <button type="button" className="btn" style={{ flex: 1 }} onClick={guardar}>Guardar recetario</button>
          <button type="button" className="btn sec" style={{ flex: 1 }} onClick={() => { setBorrador(null); setModo(dieta ? 'ver' : 'importar'); }}>Cancelar</button>
        </div>
      </section>
    );
  }

  // ——— Revisar ———
  if (modo === 'revisar' && borrador) {
    const d = borrador.dias[diaSel] || borrador.dias[0];
    const di = borrador.dias.indexOf(d);
    const sinDatos = borrador.dias.flatMap((x) => x.comidas.flatMap((c) => c.opciones.flatMap((o) => o.alimentos))).filter((a) => !a.ref).length;
    return (
      <section className="tarjeta">
        <div className="fila entre" style={{ flexWrap: 'wrap' }}><h2>Revisa la dieta</h2><span className="peq">{macros(totalDia(d))} (opción 1)</span></div>
        <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
        <div className="aviso peq">He leído {borrador.dias.length > 1 ? `${borrador.dias.length} días` : 'un día tipo'}. Corrige lo que haga falta: el nombre, los gramos o el alimento de la lista con el que se calculan los macros. {sinDatos ? <b>{sinDatos} alimento{sinDatos > 1 ? 's' : ''} sin datos (en naranja): elige uno parecido de la lista o pon las kcal.</b> : ''} Los marcados como «ración» no traían cantidad y he puesto una ración habitual.</div>
        {borrador.dias.length > 1 && <div className="chips">{borrador.dias.map((x, i) => <button type="button" key={i} className={`chip ${i === di ? 'on' : ''}`} onClick={() => setDiaSel(i)}>{x.nombre}</button>)}</div>}
        <datalist id="lista-alimentos">{ALIMENTOS.map((a) => <option key={a.nombre} value={a.nombre} />)}</datalist>
        {d.comidas.map((c, ci) => (
          <div key={ci} className="dieta-rev">
            <div className="fila entre">
              <select value={c.momento} onChange={(e) => cambiar((b) => { b.dias[di].comidas[ci].momento = e.target.value; })} style={{ fontWeight: 700 }}>{ORDEN_MOMENTOS.map((m) => <option key={m}>{m}</option>)}</select>
              <button type="button" className="nut-quitar" aria-label="Quitar comida" onClick={() => cambiar((b) => { b.dias[di].comidas.splice(ci, 1); })}>✕</button>
            </div>
            {c.opciones.map((o, oi) => (
              <div key={oi} className="dieta-opc">
                {c.opciones.length > 1 && <div className="fila entre"><span className="peq" style={{ fontWeight: 700 }}>Opción {oi + 1} · {r0(sumar(o.alimentos).kcal)} kcal</span><button type="button" className="enlace peq" onClick={() => cambiar((b) => { b.dias[di].comidas[ci].opciones.splice(oi, 1); })}>Quitar opción</button></div>}
                {o.alimentos.map((a, ai) => (
                  <div key={ai} className={`dieta-fila ${a.ref ? '' : 'sin'}`}>
                    <input aria-label="Alimento" value={a.nombre} onChange={(e) => editarAl(di, ci, oi, ai, 'nombre', e.target.value)} />
                    <input aria-label="Gramos" inputMode="decimal" value={a.gramos ?? ''} placeholder="g" onChange={(e) => editarAl(di, ci, oi, ai, 'gramos', e.target.value)} />
                    <input aria-label="Alimento de la lista" list="lista-alimentos" defaultValue={a.ref || ''} placeholder="Elegir de la lista…" onChange={(e) => editarAl(di, ci, oi, ai, 'ref', e.target.value)} />
                    {a.ref ? <span className="dieta-kcal">{r0(a.kcal)} kcal{a.estimado && <i> ración</i>}</span>
                      : <input aria-label="kcal" inputMode="decimal" placeholder="kcal" value={a.kcal || ''} onChange={(e) => editarAl(di, ci, oi, ai, 'kcal', e.target.value)} />}
                    <button type="button" className="nut-quitar" aria-label={`Quitar ${a.nombre}`} onClick={() => cambiar((b) => { b.dias[di].comidas[ci].opciones[oi].alimentos.splice(ai, 1); })}>✕</button>
                  </div>
                ))}
                <div className="fila" style={{ gap: 12 }}>
                  <button type="button" className="enlace peq" onClick={() => cambiar((b) => { b.dias[di].comidas[ci].opciones[oi].alimentos.push({ nombre: '', gramos: null, ref: null, kcal: 0, prot: 0, carb: 0, grasa: 0 }); })}>+ Alimento</button>
                  {oi === c.opciones.length - 1 && <button type="button" className="enlace peq" onClick={() => cambiar((b) => { b.dias[di].comidas[ci].opciones.push({ alimentos: [] }); })}>+ Otra opción</button>}
                </div>
              </div>
            ))}
          </div>
        ))}
        <button type="button" className="enlace" onClick={() => cambiar((b) => { b.dias[di].comidas.push({ momento: 'Snack', opciones: [{ alimentos: [] }] }); })}>+ Añadir comida</button>
        <label>Notas del nutricionista<textarea rows={3} value={borrador.notas || ''} onChange={(e) => cambiar((b) => { b.notas = e.target.value; })} /></label>
        {msg && <div className={msg.tipo}>{msg.txt}</div>}
        <div className="fila" style={{ gap: 10 }}>
          <button type="button" className="btn" style={{ flex: 1 }} onClick={guardar}>Guardar dieta</button>
          <button type="button" className="btn sec" style={{ flex: 1 }} onClick={() => { setBorrador(null); setModo(dieta ? 'ver' : 'importar'); }}>Cancelar</button>
        </div>
      </section>
    );
  }

  // ——— Ver ———
  if (!dieta) return null;
  const plan = dieta.plan;
  if (plan.tipo === 'recetario') return (
    <Recetario usuario={usuario} dieta={dieta} fecha={fecha} comidas={comidas} onApuntado={onApuntado}
      onPersona={async (p) => { const n = { ...dieta, plan: { ...plan, persona: p } }; await supabase.from('dietas').update({ plan: n.plan }).eq('id', dieta.id); onCambio?.(n); }}
      onPlan={async (pl) => { const { error } = await supabase.from('dietas').update({ plan: pl }).eq('id', dieta.id); if (error) return setMsg({ tipo: 'error', txt: error.message }); onCambio?.({ ...dieta, plan: pl }); }}
      onSubir={() => setModo('importar')} onQuitar={quitar} />
  );
  const deHoy = diaDeDieta(plan, fecha);
  const d = plan.dias[diaSel] && diaSel !== 0 ? plan.dias[diaSel] : deHoy;
  const hecha = (c) => comidas.some((x) => x.momento === momentoRegistro(c.momento) && c.opciones.some((o) => o.alimentos.some((a) => a.nombre === x.nombre)));
  return (
    <section className="tarjeta">
      <div className="fila entre" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div><h2>{dieta.nombre || 'Mi dieta'}</h2><span className="peq">{macros(totalDia(d, opc))}</span></div>
        <div className="fila" style={{ gap: 12 }}>
          <button type="button" className="enlace peq" onClick={() => { setBorrador({ ...copia(plan), editando: true }); setNombre(dieta.nombre); setDiaSel(plan.dias.indexOf(d)); setModo('revisar'); }}>Editar</button>
          <button type="button" className="enlace peq" onClick={() => setModo('importar')}>Subir otra</button>
          <button type="button" className="enlace peq" style={{ color: '#991B1B' }} onClick={quitar}>Quitar</button>
        </div>
      </div>
      {plan.dias.length > 1 && <div className="chips">{plan.dias.map((x, i) => <button type="button" key={i} className={`chip ${x === d ? 'on' : ''}`} onClick={() => setDiaSel(x === deHoy ? 0 : i)}>{x.nombre}{x === deHoy ? ' (hoy)' : ''}</button>)}</div>}
      {d.comidas.map((c) => {
        const i = opc[c.momento] || 0; const o = c.opciones[i] || c.opciones[0]; const ok = d === deHoy && hecha(c);
        return (
          <div key={c.momento} className={`dieta-comida ${ok ? 'ok' : ''}`}>
            <div className="fila entre"><strong>{c.momento}</strong><span className="peq">{r0(totalComida(c, i).kcal)} kcal</span></div>
            {c.opciones.length > 1 && <div className="chips">{c.opciones.map((_, k) => <button type="button" key={k} className={`chip ${k === i ? 'on' : ''}`} style={{ minHeight: 32 }} onClick={() => setOpc({ ...opc, [c.momento]: k })}>Opción {k + 1}</button>)}</div>}
            <ul>{o.alimentos.map((a, k) => <li key={k}><span>{a.nombre}</span><span className="peq">{a.gramos ? `${r0(a.gramos)} g` : ''}</span></li>)}</ul>
            {d === deHoy && (ok ? <span className="dieta-hecha">✓ Apuntada en el registro</span>
              : <button type="button" className="btn sec" onClick={() => apuntar(c, i)}>Me la he comido: apuntar</button>)}
          </div>
        );
      })}
      {plan.notas && <div className="an-bloque peq" style={{ whiteSpace: 'pre-line' }}><b>Notas del nutricionista</b>{plan.notas}</div>}
      {msg && <div className={msg.tipo}>{msg.txt}</div>}
    </section>
  );
}
