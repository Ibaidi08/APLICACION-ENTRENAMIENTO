'use client';
import { useRef, useState } from 'react';

const fmt = (v) => (v == null ? '—' : (Math.round(v * 10) / 10).toLocaleString('es-ES'));
const fechaCorta = (f) => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

function escalaY(min, max) {
  if (min === max) { min -= 1; max += 1; }
  const paso = Math.pow(10, Math.floor(Math.log10((max - min) / 4)));
  const p = [1, 2, 2.5, 5, 10].map((m) => m * paso).find((s) => (max - min) / s <= 5) || paso * 10;
  const a = Math.floor(min / p) * p; const b = Math.ceil(max / p) * p;
  const ticks = []; for (let t = a; t <= b + p / 2; t += p) ticks.push(Math.round(t * 1000) / 1000);
  return { a, b, ticks };
}

// Línea temporal con cruz y tooltip. datos: [{ x: 'AAAA-MM-DD', y }]
export function Linea({ datos = [], unidad = '', alto = 200, color = '#0F766E', banda, desdeCero = false, etiquetaX = fechaCorta }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const W = 520, H = alto, ml = 46, mr = 16, mt = 14, mb = 26;
  if (datos.length === 0) return <div className="graf-vacio">Sin datos todavía</div>;
  const ys = datos.map((d) => d.y);
  const { a, b, ticks } = escalaY(desdeCero ? 0 : Math.min(...ys, ...(banda || [])), Math.max(...ys, ...(banda || [])));
  const t0 = new Date(datos[0].x).getTime(); const t1 = new Date(datos[datos.length - 1].x).getTime();
  const X = (x) => ml + (t1 === t0 ? (W - ml - mr) / 2 : ((new Date(x).getTime() - t0) / (t1 - t0)) * (W - ml - mr));
  const Y = (v) => mt + (1 - (v - a) / (b - a)) * (H - mt - mb);
  const pts = datos.map((d) => [X(d.x), Y(d.y)]);
  const mover = (e) => {
    const r = ref.current.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W;
    let mejor = 0; pts.forEach((p, i) => { if (Math.abs(p[0] - px) < Math.abs(pts[mejor][0] - px)) mejor = i; });
    setHover(mejor);
  };
  const ult = datos.length - 1;
  const etiquetasX = datos.length <= 6 ? datos.map((_, i) => i) : [0, Math.floor(ult / 2), ult];
  return (
    <div className="graf" style={{ position: 'relative' }}>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" onMouseMove={mover} onMouseLeave={() => setHover(null)} onTouchStart={(e) => mover(e.touches[0])} role="img" aria-label={`Evolución: último valor ${fmt(datos[ult].y)} ${unidad}`}>
        {banda && <rect x={ml} width={W - ml - mr} y={Y(banda[1])} height={Y(banda[0]) - Y(banda[1])} fill="#CCFBF1" opacity=".6" />}
        {ticks.map((t) => <g key={t}><line x1={ml} x2={W - mr} y1={Y(t)} y2={Y(t)} stroke="#E4EBEA" /><text x={ml - 6} y={Y(t) + 4} textAnchor="end" fontSize="13" fill="#6B7280">{fmt(t)}</text></g>)}
        {etiquetasX.map((i) => <text key={i} x={pts[i][0]} y={H - 6} textAnchor={i === 0 && datos.length > 1 ? 'start' : i === ult && datos.length > 1 ? 'end' : 'middle'} fontSize="13" fill="#6B7280">{etiquetaX(datos[i].x)}</text>)}
        <path d={pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === ult || i === hover ? 5 : 3} fill={color} stroke="#F1F5F4" strokeWidth="2" />)}
        <text x={Math.min(pts[ult][0], W - mr)} y={pts[ult][1] - 10} textAnchor="end" fontSize="13" fontWeight="700" fill="#111">{fmt(datos[ult].y)} {unidad}</text>
        {hover != null && <line x1={pts[hover][0]} x2={pts[hover][0]} y1={mt} y2={H - mb} stroke="#9CA3AF" strokeDasharray="3 3" />}
      </svg>
      {hover != null && (
        <div className="graf-tip" style={{ left: `${(pts[hover][0] / W) * 100}%` }}>
          <span>{etiquetaX(datos[hover].x)}</span><b>{fmt(datos[hover].y)} {unidad}</b>{datos[hover].nota && <span>{datos[hover].nota}</span>}
        </div>
      )}
    </div>
  );
}

// Barras (apiladas si hay varias partes). datos: [{ x: etiqueta, partes: [{ v, color, nombre }] }]
export function Barras({ datos = [], unidad = '', alto = 200, leyenda }) {
  const [hover, setHover] = useState(null);
  const W = 520, H = alto, ml = 46, mr = 8, mt = 14, mb = 26;
  const totales = datos.map((d) => d.partes.reduce((s, p) => s + (p.v || 0), 0));
  if (!totales.some((t) => t > 0)) return <div className="graf-vacio">Sin datos todavía</div>;
  const { b, ticks } = escalaY(0, Math.max(...totales));
  const bw = (W - ml - mr) / datos.length; const ancho = Math.min(36, bw * 0.62);
  const Y = (v) => mt + (1 - v / b) * (H - mt - mb);
  return (
    <div className="graf" style={{ position: 'relative' }}>
      {leyenda && <div className="graf-leyenda">{leyenda.map((l) => <span key={l.nombre}><i style={{ background: l.color }} />{l.nombre}</span>)}</div>}
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" onMouseLeave={() => setHover(null)} role="img" aria-label="Gráfica de barras por semana">
        {ticks.map((t) => <g key={t}><line x1={ml} x2={W - mr} y1={Y(t)} y2={Y(t)} stroke="#E4EBEA" /><text x={ml - 6} y={Y(t) + 4} textAnchor="end" fontSize="13" fill="#6B7280">{fmt(t)}</text></g>)}
        {datos.map((d, i) => {
          const cx = ml + bw * i + bw / 2; let acc = 0;
          const visibles = d.partes.filter((p) => p.v > 0);
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
              <rect x={ml + bw * i} y={mt} width={bw} height={H - mt - mb} fill="transparent" />
              {visibles.map((p, j) => {
                const y0 = Y(acc); acc += p.v; const y1 = Y(acc);
                const h = Math.max(0, y0 - y1 - (j < visibles.length - 1 ? 2 : 0));
                const arriba = j === visibles.length - 1;
                return <path key={j} d={arriba && h > 4
                  ? `M${cx - ancho / 2},${y0} V${y1 + 4} Q${cx - ancho / 2},${y1} ${cx - ancho / 2 + 4},${y1} H${cx + ancho / 2 - 4} Q${cx + ancho / 2},${y1} ${cx + ancho / 2},${y1 + 4} V${y0} Z`
                  : `M${cx - ancho / 2},${y0} V${y0 - h} H${cx + ancho / 2} V${y0} Z`} fill={p.color} opacity={hover == null || hover === i ? 1 : 0.45} />;
              })}
              {(i % Math.ceil(datos.length / 8) === 0 || i === datos.length - 1) && <text x={cx} y={H - 6} textAnchor="middle" fontSize="13" fill="#6B7280">{d.x}</text>}
            </g>
          );
        })}
      </svg>
      {hover != null && (
        <div className="graf-tip" style={{ left: `${((ml + bw * hover + bw / 2) / W) * 100}%` }}>
          <span>{datos[hover].titulo || datos[hover].x}</span><b>{fmt(totales[hover])} {unidad}</b>
          {datos[hover].partes.length > 1 && datos[hover].partes.filter((p) => p.v > 0).map((p) => <span key={p.nombre}><i style={{ background: p.color }} />{p.nombre}: {fmt(p.v)}</span>)}
        </div>
      )}
    </div>
  );
}
