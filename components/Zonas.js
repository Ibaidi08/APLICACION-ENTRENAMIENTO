'use client';
import { ZONAS_FC, minutosBloque } from '@/lib/zonas';

// Tabla de las 5 zonas con sus pulsaciones.
export function TablaZonas({ zonas, compacta = false }) {
  if (!zonas) return null;
  return (
    <div className={`zonas ${compacta ? 'compacta' : ''}`}>
      {zonas.map((x) => (
        <div key={x.z} className="zona" style={{ '--zc': x.color }}>
          <span className="zona-z">Z{x.z}</span>
          <span className="zona-txt">
            <strong>{x.nombre}</strong>
            {!compacta && <span className="peq">{x.habla} · RPE {x.rpe}</span>}
          </span>
          <span className="zona-ppm"><b>{x.min}–{x.max}</b> ppm</span>
        </div>
      ))}
    </div>
  );
}

// Dibujo de la sesión: cada tramo con el color y la altura de su zona.
export function TiraBloques({ bloques = [], alto = 64 }) {
  const tramos = [];
  bloques.forEach((b) => {
    const r = Number(b.rep) || 1;
    for (let i = 0; i < r; i++) {
      tramos.push({ min: Number(b.min) || 0, zona: Number(b.zona) || 1 });
      if (i < r - 1 && Number(b.rec_min)) tramos.push({ min: Number(b.rec_min), zona: Number(b.rec_zona) || 1 });
    }
  });
  const total = tramos.reduce((a, t) => a + t.min, 0);
  if (!total) return null;
  return (
    <div className="tira" style={{ height: alto }} role="img" aria-label={`Sesión de ${total} minutos por zonas`}>
      {tramos.map((t, i) => (
        <span key={i} title={`${t.min}' en Z${t.zona}`}
          style={{ flexGrow: t.min, height: `${20 + t.zona * 16}%`, background: ZONAS_FC[t.zona - 1].color }} />
      ))}
    </div>
  );
}

// Reparto de minutos por zona (barra apilada + leyenda).
export function RepartoZonas({ minutos }) {
  const total = minutos.reduce((a, b) => a + b, 0);
  if (!total) return <span className="peq">Sin minutos de cardio todavía.</span>;
  const suave = minutos[0] + minutos[1];
  const pct = Math.round((suave / total) * 100);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="reparto">
        {minutos.map((m, i) => m > 0 && <span key={i} style={{ flexGrow: m, background: ZONAS_FC[i].color }} title={`Z${i + 1}: ${m} min`} />)}
      </div>
      <div className="chips">
        {minutos.map((m, i) => <span key={i} className="chip" style={{ cursor: 'default' }}><i className="punto" style={{ background: ZONAS_FC[i].color }} />Z{i + 1} · {Math.round(m)}′</span>)}
      </div>
      <span className="peq">
        <b style={{ color: 'var(--texto)' }}>{pct}% suave</b> (Z1–Z2) y {100 - pct}% intenso.{' '}
        {pct >= 75 ? 'Buen reparto: lo recomendado es alrededor de 80/20.' : 'Para mejorar la base, intenta que alrededor del 80% sea en Z1–Z2.'}
      </span>
    </div>
  );
}

export const minutosTramo = minutosBloque;
