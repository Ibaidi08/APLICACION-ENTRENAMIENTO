'use client';
import { useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import { momentoDeTipo } from '@/lib/dieta';

const r0 = (x) => Math.round(Number(x) || 0);
const r1 = (x) => String(Math.round((Number(x) || 0) * 10) / 10).replace('.', ',');
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const COLOR_VAL = { cumple: ['#DCFCE7', '#166534'], 'cumple en kcal': ['#FEF3C7', '#92400E'], 'se desvia': ['#FEE2E2', '#991B1B'] };
const nombreTipo = (t) => (/comida/i.test(t) && !/merienda/i.test(t) ? 'Comidas' : /merienda|desayuno/i.test(t) ? 'Meriendas y desayunos' : /cena/i.test(t) ? 'Cenas' : t);

export default function Recetario({ usuario, dieta, fecha, comidas = [], onApuntado, onPersona, onSubir, onQuitar }) {
  const plan = dieta.plan;
  const p = plan.persona || plan.personas[0];
  const tipos = [...new Set(plan.recetas.map((r) => r.tipo))];
  const [tipo, setTipo] = useState(tipos[0]);
  const [q, setQ] = useState('');
  const [abierta, setAbierta] = useState(null);
  const [orden, setOrden] = useState('pdf');
  const [msg, setMsg] = useState(null);

  const obj = plan.objetivos?.[p];
  const objTipo = plan.objetivosComida?.[p] && Object.entries(plan.objetivosComida[p]).find(([k]) => norm(k).split(/\W+/).some((w) => w.length > 3 && norm(tipo).includes(w)))?.[1];
  let lista = plan.recetas.filter((r) => r.tipo === tipo && r.macros[p] && (!q.trim() || norm(r.nombre + ' ' + (r.ingredientes[p] || []).map((i) => i.nombre).join(' ')).includes(norm(q.trim()))));
  if (orden === 'prot') lista = [...lista].sort((a, b) => b.macros[p].prot - a.macros[p].prot);
  if (orden === 'kcal') lista = [...lista].sort((a, b) => a.macros[p].kcal - b.macros[p].kcal);
  const apuntadas = new Set(comidas.map((c) => c.nombre));

  const apuntar = async (r) => {
    const m = r.macros[p];
    const { error } = await supabase.from('comidas').insert({ usuario_id: usuario.id, fecha, momento: momentoDeTipo(r.tipo), nombre: r.nombre, gramos: null, kcal: m.kcal || 0, prot: m.prot || 0, carb: m.carb || 0, grasa: m.grasa || 0 });
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    setMsg({ tipo: 'aviso', txt: `«${r.nombre}» apuntada en ${momentoDeTipo(r.tipo).toLowerCase()}.` });
    onApuntado?.();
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
      {obj && <div className="rec-obj"><span>Objetivo diario</span><b>{r0(obj.kcal)} kcal</b><span>{r0(obj.prot)} P · {r0(obj.carb)} HC · {r0(obj.grasa)} G</span></div>}

      <div className="chips">
        {tipos.map((t) => <button type="button" key={t} className={`chip ${t === tipo ? 'on' : ''}`} aria-pressed={t === tipo} onClick={() => { setTipo(t); setAbierta(null); }}>{nombreTipo(t)} <span className="peq">({plan.recetas.filter((r) => r.tipo === t && r.macros[p]).length})</span></button>)}
      </div>
      {objTipo && <span className="peq">Objetivo para esta comida: <b>{r0(objTipo.kcal)} kcal · {r0(objTipo.prot)} P · {r0(objTipo.carb)} HC · {r0(objTipo.grasa)} G</b></span>}
      <div className="fila" style={{ gap: 8, flexWrap: 'wrap' }}>
        <input type="search" aria-label="Buscar receta" placeholder="Buscar: pasta, salmón, pollo…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: '1 1 200px', background: '#fff' }} />
        <select aria-label="Ordenar" value={orden} onChange={(e) => setOrden(e.target.value)} style={{ flex: '0 0 auto' }}>
          <option value="pdf">Orden del PDF</option><option value="prot">Más proteína</option><option value="kcal">Menos calorías</option>
        </select>
      </div>
      {msg && <div className={msg.tipo}>{msg.txt}</div>}

      <div className="rec-lista">
        {lista.map((r) => {
          const m = r.macros[p]; const v = r.valoracion?.[p]; const cv = COLOR_VAL[norm(v)]; const ab = abierta === r.nombre; const hecha = apuntadas.has(r.nombre);
          return (
            <div key={r.nombre} className={`rec ${ab ? 'abierta' : ''}`}>
              <button type="button" className="rec-cab" aria-expanded={ab} onClick={() => setAbierta(ab ? null : r.nombre)}>
                <div className="rec-tit"><b>{r.nombre}</b>
                  <span className="peq">{r.origen && /nueva/i.test(r.origen) ? 'Receta nueva' : 'Del nutricionista'}{v && v !== '—' && cv ? <span className="nivel" style={{ background: cv[0], color: cv[1], borderColor: cv[1], marginLeft: 6 }}>{v}</span> : null}{hecha && <span className="nivel" style={{ marginLeft: 6 }}>✓ Hoy</span>}</span></div>
                <div className="rec-mac"><b>{r0(m.kcal)}</b><span>kcal</span></div>
                <div className="rec-mini peq"><span>{r1(m.prot)} P</span><span>{r1(m.carb)} HC</span><span>{r1(m.grasa)} G</span></div>
              </button>
              {ab && (
                <div className="rec-cuerpo">
                  {(r.ingredientes[p] || []).length > 0 && (
                    <table className="rec-tabla"><tbody>
                      {r.ingredientes[p].map((i) => <tr key={i.nombre}><td>{i.nombre}</td><td><b>{r1(i.cantidad)} {i.unidad}</b></td><td className="peq">{i.como}</td></tr>)}
                    </tbody></table>
                  )}
                  {r.alGusto && <span className="peq"><b>Al gusto:</b> {r.alGusto}</span>}
                  {r.preparacion && <div className="an-bloque peq"><b>Preparación y reparto</b>{r.preparacion}</div>}
                  {r.nota && <span className="peq"><b>Valoración:</b> {r.nota}</span>}
                  <button type="button" className="btn" onClick={() => apuntar(r)}>Apuntar en {momentoDeTipo(r.tipo).toLowerCase()} · {fecha === hoyISO() ? 'hoy' : fecha.split('-').reverse().join('/')}</button>
                </div>
              )}
            </div>
          );
        })}
        {!lista.length && <span className="peq">No hay recetas que coincidan.</span>}
      </div>
    </section>
  );
}
