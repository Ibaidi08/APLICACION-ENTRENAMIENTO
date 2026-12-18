'use client';
import { useEffect, useState } from 'react';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';

const PREG = [
  ['fatiga', 'Fatiga', 'Muy cansado', 'Muy fresco'],
  ['sueno', 'Calidad del sueño', 'Insomnio', 'Muy reparador'],
  ['dolor', 'Dolor muscular', 'Mucho dolor', 'Sin dolor'],
  ['estres', 'Estrés', 'Muy estresado', 'Muy relajado'],
  ['animo', 'Estado de ánimo', 'Muy bajo', 'Muy bueno'],
];

export default function Wellness() {
  const { user, perfil } = useSesion();
  const [v, setV] = useState({ fatiga: 3, sueno: 3, dolor: 3, estres: 3, animo: 3 });
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('wellness').select('*').eq('usuario_id', user.id).eq('fecha', hoyISO()).maybeSingle()
      .then(({ data }) => data && setV({ fatiga: data.fatiga, sueno: data.sueno, dolor: data.dolor, estres: data.estres, animo: data.animo }));
  }, [user]);

  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const estado = total >= 19 ? ['Listo para entrenar', '#86EFAC'] : total >= 14 ? ['Normal', '#FDE68A'] : ['Avisa a tu entrenador', '#FCA5A5'];
  const guardar = async () => {
    const { error } = await supabase.from('wellness').upsert({ usuario_id: user.id, fecha: hoyISO(), ...v }, { onConflict: 'usuario_id,fecha' });
    if (!error) setOk(true);
  };

  return (
    <Pantalla titulo="Wellness de hoy" subtitulo="5 preguntas · menos de 30 segundos" perfil={perfil}>
      {PREG.map(([k, t, bajo, alto]) => (
        <section key={k} className="tarjeta" style={{ gap: 8 }}>
          <div className="fila entre"><strong>{t}</strong><span className="peq">{v[k]} / 5</span></div>
          <div className="opciones">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} className={`op ${v[k] === n ? 'on' : ''}`} aria-label={`${t} ${n}`} onClick={() => { setV({ ...v, [k]: n }); setOk(false); }}>{n}</button>
            ))}
          </div>
          <div className="fila entre peq"><span>{bajo}</span><span>{alto}</span></div>
        </section>
      ))}
      <section className="hero fila entre">
        <div><div className="sub">Puntuación total</div><b style={{ fontFamily: 'Space Grotesk', fontSize: 26 }}>{total} / 25</b></div>
        <span style={{ background: estado[1], color: '#0A0A0A', borderRadius: 999, padding: '6px 10px', fontSize: 13, fontWeight: 600 }}>{estado[0]}</span>
      </section>
      <button className="btn" onClick={guardar}>{ok ? 'Guardado ✓' : 'Guardar'}</button>
      <span className="peq" style={{ textAlign: 'center' }}>Basado en el cuestionario de McLean et al. (2010). 5 = mejor estado.</span>
    </Pantalla>
  );
}
