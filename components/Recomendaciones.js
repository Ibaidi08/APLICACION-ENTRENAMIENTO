import { PAUTA_FASE, RECOMENDACIONES } from '@/lib/datos';

// Recomendaciones generales para una lesión según su zona y fase.
export default function Recomendaciones({ lesion, onAnadir }) {
  const fase = lesion.fase || 'Readaptación';
  const lista = RECOMENDACIONES[lesion.zona]?.[fase] || [];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <strong style={{ fontSize: 14 }}>Recomendado para {lesion.zona.toLowerCase()} · fase {fase.toLowerCase()}</strong>
      <span className="peq">{PAUTA_FASE[fase]}</span>
      {lista.length > 0 ? (
        <div className="chips">
          {lista.map((e) => onAnadir
            ? <button type="button" key={e} className="chip" onClick={() => onAnadir(e)}>+ {e}</button>
            : <span key={e} className="chip" style={{ display: 'inline-flex', alignItems: 'center' }}>{e}</span>)}
        </div>
      ) : <span className="peq">Para esta zona tu entrenador te preparará ejercicios a medida.</span>}
      <span className="peq">Son orientaciones generales y no sustituyen la valoración de tu fisio o tu médico.</span>
    </div>
  );
}
