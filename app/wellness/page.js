'use client';
import { useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import { PREG, HORAS, ESCALAS_EXTRA, ZONAS, REGLA, total as sumar, avisos } from '@/lib/wellness';

const BASE = { fatiga: 3, sueno: 3, dolor: 3, estres: 3, animo: 3 };

function Escala({ t, bajo, alto, valor, onCambio }) {
  return (
    <section className="tarjeta" style={{ gap: 8 }}>
      <div className="fila entre"><strong>{t}</strong><span className="peq">{valor ?? '—'} / 5</span></div>
      <div className="opciones">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} className={`op ${valor === n ? 'on' : ''}`} aria-label={`${t} ${n}`} aria-pressed={valor === n} onClick={() => onCambio(n)}>{n}</button>
        ))}
      </div>
      <div className="fila entre peq"><span>{bajo}</span><span>{alto}</span></div>
    </section>
  );
}

function SiNo({ valor, onCambio, etiqueta }) {
  return (
    <div className="chips" role="group" aria-label={etiqueta}>
      <button type="button" className={`chip ${valor === false ? 'on' : ''}`} aria-pressed={valor === false} onClick={() => onCambio(false)}>No</button>
      <button type="button" className={`chip ${valor === true ? 'on' : ''}`} aria-pressed={valor === true} onClick={() => onCambio(true)}>Sí</button>
    </div>
  );
}

export default function Wellness() {
  const { user, perfil } = useSesion();
  const [v, setV] = useState(BASE);
  const [ex, setEx] = useState({});
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    supabase.from('wellness').select('*').eq('usuario_id', user.id).eq('fecha', hoyISO()).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setV({ fatiga: data.fatiga, sueno: data.sueno, dolor: data.dolor, estres: data.estres, animo: data.animo });
        setEx(data.extra || {});
      });
  }, [user]);

  const cambiaV = (k, n) => { setV({ ...v, [k]: n }); setOk(false); };
  const cambiaEx = (cambio) => { setEx({ ...ex, ...cambio }); setOk(false); };
  const total = sumar(v);
  const estado = total >= 19 ? ['Listo para entrenar', '#86EFAC'] : total >= 14 ? ['Normal', '#FDE68A'] : ['Avisa a tu entrenador', '#FCA5A5'];
  const lista = avisos(ex);
  const mujer = perfil?.sexo === 'mujer';

  const guardar = async () => {
    setError('');
    const fila = { usuario_id: user.id, fecha: hoyISO(), ...v };
    let { error: e } = await supabase.from('wellness').upsert({ ...fila, extra: ex }, { onConflict: 'usuario_id,fecha' });
    if (e && /extra/i.test(e.message || '')) {
      // La columna "extra" aún no existe en la base de datos: guardamos al menos las 5 preguntas.
      ({ error: e } = await supabase.from('wellness').upsert(fila, { onConflict: 'usuario_id,fecha' }));
      if (!e) setError('Se han guardado las 5 preguntas principales. Para guardar las demás hay que ejecutar wellness_extra.sql en Supabase.');
    }
    if (e) setError('No se pudo guardar. Inténtalo de nuevo.');
    else setOk(true);
  };

  return (
    <Pantalla titulo="Wellness de hoy" subtitulo="Menos de un minuto · 5 = mejor estado" perfil={perfil}>
      <h2 style={{ fontSize: 17 }}>Cómo estás</h2>
      {PREG.map(([k, t, bajo, alto]) => (
        <Escala key={k} t={t} bajo={bajo} alto={alto} valor={v[k]} onCambio={(n) => cambiaV(k, n)} />
      ))}
      <section className="hero fila entre">
        <div><div className="sub">Puntuación total</div><b style={{ fontFamily: 'Space Grotesk', fontSize: 26 }}>{total} / 25</b></div>
        <span style={{ background: estado[1], color: '#0A0A0A', borderRadius: 999, padding: '6px 10px', fontSize: 13, fontWeight: 600 }}>{estado[0]}</span>
      </section>

      <h2 style={{ fontSize: 17, marginTop: 6 }}>Más detalle <span className="peq" style={{ fontWeight: 400 }}>· no suma a la puntuación</span></h2>
      <section className="tarjeta" style={{ gap: 8 }}>
        <div className="fila entre"><strong>Horas de sueño</strong><span className="peq">{ex.horas != null ? `${ex.horas === 5 ? '≤5' : ex.horas === 9 ? '≥9' : ex.horas} h` : '—'}</span></div>
        <div className="opciones">
          {HORAS.map(([txt, n]) => (
            <button type="button" key={n} className={`op ${ex.horas === n ? 'on' : ''}`} aria-pressed={ex.horas === n} onClick={() => cambiaEx({ horas: n })}>{txt}</button>
          ))}
        </div>
      </section>
      {ESCALAS_EXTRA.map(([k, t, bajo, alto]) => (
        <Escala key={k} t={t} bajo={bajo} alto={alto} valor={ex[k]} onCambio={(n) => cambiaEx({ [k]: n })} />
      ))}
      <section className="tarjeta" style={{ gap: 8 }}>
        <strong>¿Te encuentras mal?</strong>
        <span className="peq">Resfriado, fiebre, garganta o estómago.</span>
        <SiNo etiqueta="¿Te encuentras mal?" valor={ex.enfermo} onCambio={(b) => cambiaEx({ enfermo: b })} />
      </section>
      <section className="tarjeta" style={{ gap: 8 }}>
        <strong>¿Te duele alguna zona concreta?</strong>
        <span className="peq">Un dolor localizado, no las agujetas de siempre.</span>
        <SiNo etiqueta="¿Te duele alguna zona concreta?" valor={ex.dolor_zona} onCambio={(b) => cambiaEx({ dolor_zona: b, ...(b ? {} : { zonas: [] }) })} />
        {ex.dolor_zona && (
          <div className="chips" role="group" aria-label="Zonas con dolor">
            {ZONAS.map((z) => {
              const on = (ex.zonas || []).includes(z);
              return <button type="button" key={z} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => cambiaEx({ zonas: on ? ex.zonas.filter((x) => x !== z) : [...(ex.zonas || []), z] })}>{z}</button>;
            })}
          </div>
        )}
      </section>
      {mujer && (
        <section className="tarjeta" style={{ gap: 8 }}>
          <strong>¿Estás con la regla? <span className="peq" style={{ fontWeight: 400 }}>(opcional)</span></strong>
          <span className="peq">Ayuda a entender cambios de energía o rendimiento a lo largo del mes.</span>
          <div className="chips">
            {REGLA.map(([k, txt]) => (
              <button type="button" key={k} className={`chip ${ex.regla === k ? 'on' : ''}`} aria-pressed={ex.regla === k} onClick={() => cambiaEx({ regla: ex.regla === k ? undefined : k })}>{txt}</button>
            ))}
          </div>
        </section>
      )}

      {lista.length > 0 && (
        <div className="aviso" style={{ background: '#FEF3C7', color: '#78350F' }}>
          <b>Tu entrenador verá estos avisos:</b>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{lista.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <button className="btn" onClick={guardar}>{ok ? 'Guardado ✓' : 'Guardar'}</button>
      <span className="peq" style={{ textAlign: 'center' }}>La puntuación /25 es el cuestionario de McLean et al. (2010). Las preguntas de “Más detalle” se guardan aparte.</span>
    </Pantalla>
  );
}
