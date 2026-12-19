'use client';
import { useEffect, useState } from 'react';
import { supabase, hoyISO } from '@/lib/supabase';
import { CampoFecha } from '@/components/CampoFecha';
import { CAMPOS_CASA, GRUPOS_ISAK, calcular, EXPLICA } from '@/lib/antropometria';
import { Silueta, Somatocarta } from '@/components/CuerpoSVG';
import { valorNum } from '@/lib/tests';

const fechaCorta = (f) => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: '2-digit' });
const r1 = (x) => (x == null ? '—' : String(Math.round(x * 10) / 10).replace('.', ','));
const MODOS = { casa: { id: 'antropo_casa', nombre: 'En casa (cinta y báscula)' }, isak: { id: 'antropo_isak', nombre: 'Laboratorio (ISAK)' } };

export default function PanelAntropometria({ usuario }) {
  const [modo, setModo] = useState('casa');
  const [form, setForm] = useState({});
  const [fecha, setFecha] = useState(hoyISO());
  const [hist, setHist] = useState([]);
  const [ver, setVer] = useState(null); // registro del historial que se está viendo
  const [msg, setMsg] = useState(null);

  const cargar = () => supabase.from('tests_resultados').select('*').eq('usuario_id', usuario.id).in('test', ['antropo_casa', 'antropo_isak']).order('fecha', { ascending: true })
    .then(({ data }) => setHist(data || []));
  useEffect(() => { if (usuario?.id) cargar(); }, [usuario?.id]);

  const datos = ver ? ver.datos : Object.fromEntries(Object.entries(form).map(([k, v]) => [k, valorNum(v)]).filter(([, v]) => v != null && !Number.isNaN(v)));
  const r = calcular(datos, usuario);
  const so = r.soma;
  const puntos = hist.filter((h) => h.test === 'antropo_isak').map((h) => ({ ...calcular(h.datos, usuario).soma, etiqueta: fechaCorta(h.fecha) })).filter((p) => p.x != null);
  if (!ver && so.x != null) puntos.push({ ...so, etiqueta: 'Ahora' });

  const guardar = async (e) => {
    e.preventDefault();
    if (!datos.peso || !datos.talla) return setMsg({ tipo: 'error', txt: 'Peso y talla son obligatorios.' });
    const { error } = await supabase.from('tests_resultados').insert({ usuario_id: usuario.id, fecha, test: MODOS[modo].id, datos });
    if (error) return setMsg({ tipo: 'error', txt: error.message });
    setMsg({ tipo: 'aviso', txt: 'Valoración guardada.' }); setForm({}); cargar();
  };
  const input = (c) => (
    <label key={c.k} title={c.ayuda}>{c.label} ({c.unidad})
      <input inputMode="decimal" value={form[c.k] ?? ''} onChange={(e) => { setVer(null); setForm({ ...form, [c.k]: e.target.value }); }} />
      {c.ayuda && modo === 'casa' && <span className="peq" style={{ fontWeight: 400 }}>{c.ayuda}</span>}
    </label>
  );

  return (
    <div className="cols">
      <form className="tarjeta" style={{ flex: '1 1 360px' }} onSubmit={guardar}>
        <h2>Valoración antropométrica</h2>
        <div className="pestanas">
          {Object.entries(MODOS).map(([k, m]) => <button type="button" key={k} className={modo === k ? 'activo' : ''} onClick={() => { setModo(k); setVer(null); }}>{m.nombre}</button>)}
        </div>
        {modo === 'casa' ? (
          <div className="aviso peq">Solo necesitas una <b>báscula</b> y una <b>cinta métrica de costura</b>. Mide sobre la piel, con la cinta recta y sin apretar, 2 veces cada medida (apunta la media). Mejor por la mañana. Sirve para el % graso estimado, los índices de salud y la silueta. Para el <b>somatotipo</b> hacen falta pliegues y diámetros (modo laboratorio).</div>
        ) : (
          <div className="aviso peq">Perfil restringido ISAK. Copia los valores medios (o medianas) del informe del antropometrista. Con tríceps, subescapular, supraespinal, pierna, brazo contraído, pierna (perímetro), húmero, fémur, peso y talla se calcula el somatotipo Heath-Carter.</div>
        )}
        <CampoFecha etiqueta="Fecha" value={fecha} onChange={setFecha} />
        {modo === 'casa'
          ? <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', alignItems: 'start' }}>{CAMPOS_CASA.map(input)}</div>
          : GRUPOS_ISAK.map((g) => (
            <div key={g.titulo} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="peq" style={{ fontWeight: 700 }}>{g.titulo}</span>
              <div className="rejilla" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', alignItems: 'end' }}>{g.campos.map(input)}</div>
            </div>
          ))}
        {msg && <div className={msg.tipo}>{msg.txt}</div>}
        <button className="btn">Guardar valoración</button>

        {hist.length > 0 && <>
          <strong style={{ fontSize: 14, marginTop: 6 }}>Historial</strong>
          {[...hist].reverse().map((h) => {
            const c = calcular(h.datos, usuario);
            return (
              <button type="button" key={h.id} className="test-res" style={{ background: ver?.id === h.id ? '#fff' : 'transparent', border: 0, borderBottom: '1px solid var(--linea)', font: 'inherit', textAlign: 'left', cursor: 'pointer', borderRadius: 8, padding: '8px 6px' }} onClick={() => setVer(ver?.id === h.id ? null : h)}>
                <span><strong>{fechaCorta(h.fecha)}</strong> <span className="peq">· {h.test === 'antropo_isak' ? 'ISAK' : 'En casa'}</span></span>
                <span className="peq" style={{ textAlign: 'right' }}>{h.datos.peso} kg{c.grasa != null ? ` · ${r1(c.grasa)} % graso` : ''}{c.soma.clase ? ` · ${r1(c.soma.endo)}-${r1(c.soma.meso)}-${r1(c.soma.ecto)}` : ''}</span>
              </button>
            );
          })}
        </>}
      </form>

      <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <section className="tarjeta" style={{ background: '#111', color: '#fff', border: '1px solid #2DD4BF' }}>
          <div className="fila entre"><h2 style={{ color: '#fff' }}>{ver ? `Valoración del ${fechaCorta(ver.fecha)}` : 'Resultado'}</h2>{ver && <button type="button" className="chip" onClick={() => setVer(null)}>Volver al formulario</button>}</div>
          <div className="antro-res">
            <Silueta d={datos} perfil={usuario} meso={so.meso} grasa={r.grasa} alto={360} />
            <div className="antro-datos">
              {so.clase && <div><span className="peq" style={{ color: '#9CA3AF' }}>Somatotipo</span><b style={{ fontSize: 22, color: '#2DD4BF' }}>{so.clase.nombre}</b><span style={{ fontFamily: 'Space Grotesk', fontSize: 18 }}>{r1(so.endo)} – {r1(so.meso)} – {r1(so.ecto)}</span></div>}
              {r.grasa != null && <div><span className="peq" style={{ color: '#9CA3AF' }}>% graso · {r.metodoGrasa}</span><b style={{ fontSize: 26 }}>{r1(r.grasa)} %</b><span className="peq" style={{ color: '#CCFBF1' }}>{r.grasaNivel}{r.masaGrasa ? ` · ${r1(r.masaGrasa)} kg de grasa · ${r1(r.masaLibre)} kg magros` : ''}</span></div>}
              {r.masaMuscular != null && <div><span className="peq" style={{ color: '#9CA3AF' }}>Masa muscular (Lee)</span><b style={{ fontSize: 22 }}>{r1(r.masaMuscular)} kg</b>{r.masaMuscularPct && <span className="peq" style={{ color: '#CCFBF1' }}>{r1(r.masaMuscularPct)} % del peso</span>}</div>}
              {r.indices.map((x) => <div key={x.label}><span className="peq" style={{ color: '#9CA3AF' }}>{x.label}</span><b>{String(x.valor).replace('.', ',')} {x.unidad}</b>{x.nota && <span className="peq" style={{ color: '#CCFBF1' }}>{x.nota}</span>}</div>)}
              {!datos.peso && <span className="peq" style={{ color: '#9CA3AF' }}>Rellena las medidas y aquí verás la silueta y los resultados al momento.</span>}
            </div>
          </div>
        </section>

        <section className="tarjeta">
          <h2>Somatocarta</h2>
          {puntos.length ? <Somatocarta puntos={puntos} /> : <span className="peq">Aparece con una valoración de laboratorio (pliegues y diámetros).</span>}
          {so.clase && <span className="peq"><b>{so.clase.nombre}.</b> {EXPLICA[so.clase.dominante] || 'Los tres componentes están equilibrados.'}</span>}
          <div className="an-bloque peq">
            <span><b>Endomorfia</b> (1.ª cifra): {EXPLICA.endo.split(': ')[1]}</span>
            <span><b>Mesomorfia</b> (2.ª): {EXPLICA.meso.split(': ')[1]}</span>
            <span><b>Ectomorfia</b> (3.ª): {EXPLICA.ecto.split(': ')[1]}</span>
            <span>Referencia: futbolistas y velocistas suelen ser mesomorfos balanceados o ecto-mesomorfos (≈ 2-5-2); fondistas, ecto-mesomorfos o mesomorfo-ectomorfos.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
