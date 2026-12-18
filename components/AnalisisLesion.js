'use client';
import { analizarLesion } from '@/lib/analisisLesion';
import { CAT } from '@/lib/tests';

const Lista = ({ titulo, items, color, icono }) => (items?.length ? (
  <div className="an-bloque">
    <strong style={{ color }}>{icono} {titulo}</strong>
    <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
  </div>
) : null);

// vista: 'entrenador' (análisis técnico y método) o 'usuario' (explicación sencilla)
export default function AnalisisLesion({ lesion, vista = 'usuario', onTest }) {
  const a = analizarLesion(lesion);
  const s = a.semaforo;
  if (vista === 'usuario') {
    return (
      <div className="analisis">
        <div className="an-cab"><span className="an-luz" style={{ background: s.color }} /><strong>{a.patologia || `Lesión de ${lesion.zona.toLowerCase()}`}</strong></div>
        <p>{a.usuario.mensaje}</p>
        <p style={{ borderLeft: `4px solid ${s.color}`, paddingLeft: 10 }}><b>Hoy, con dolor {Number(lesion.dolor) || 0}/10:</b> {a.usuario.dolor}</p>
        <div className="an-cols">
          <Lista titulo="Puedes hacer" items={a.usuario.puede} color="#15803D" icono="✓" />
          <Lista titulo="Mejor evita" items={a.usuario.evitar} color="#B91C1C" icono="✕" />
        </div>
        <span className="peq">{a.usuario.regla}</span>
        <span className="peq">Es una orientación automática a partir de tu ficha; no sustituye a tu fisio o tu médico.</span>
      </div>
    );
  }
  const e = a.entrenador;
  return (
    <div className="analisis">
      <div className="an-cab"><span className="an-luz" style={{ background: s.color }} /><strong>Análisis para el entrenador</strong><span className="peq">{s.titulo}</span></div>
      <p>{e.resumen}</p>
      <div className="an-bloque"><strong>Método de mejora</strong><p>{e.metodo}</p><p className="peq"><b>Dosis en esta fase:</b> {e.parametros}</p></div>
      <div className="an-cols">
        <Lista titulo={`Qué trabajar en fase ${(lesion.fase || 'readaptación').toLowerCase()}`} items={e.ejercicios} color="#0F766E" icono="→" />
        <Lista titulo="Puede hacer" items={e.puede} color="#15803D" icono="✓" />
        <Lista titulo="Evitar" items={e.evitar} color="#B91C1C" icono="✕" />
        <Lista titulo="Criterios para avanzar de fase" items={e.criterios} color="#1D4ED8" icono="◎" />
      </div>
      {e.tests.length > 0 && (
        <div className="an-bloque">
          <strong>Tests para valorar el progreso</strong>
          <div className="chips">{e.tests.map((t) => (
            <button type="button" key={t.id} className="chip" style={{ borderColor: CAT[t.cat].color }} onClick={() => onTest?.(t)} disabled={!onTest}>{onTest ? '+ ' : ''}{t.nombre}</button>
          ))}</div>
        </div>
      )}
      <Lista titulo="Señales de alarma" items={e.alarma} color="#B45309" icono="⚠" />
      <span className="peq">Orientación automática a partir de la ficha. Revísala con el informe y el fisio.</span>
    </div>
  );
}
