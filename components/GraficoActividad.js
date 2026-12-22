'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

// Gráfico de una actividad importada: pulsaciones en el tiempo sobre las
// bandas de color de las zonas, y debajo el perfil de altitud si lo hay.
// Al pasar el dedo o el ratón se ve el minuto, la FC, la zona, el ritmo y la altitud.

const H = 200, ML = 34, MR = 30, MT = 8, MB = 22, HA = 56;
const reloj = (s) => { if (s < 120 && s % 60) return `${Math.round(s)} s`; const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m}′`; };
const ritmoTxt = (sPorKm) => (sPorKm && sPorKm < 1800 ? `${Math.floor(sPorKm / 60)}:${String(Math.round(sPorKm % 60)).padStart(2, '0')} /km` : null);

export default function GraficoActividad({ serie, zonas }) {
  const caja = useRef(null);
  const marco = useRef(null);
  const [i, setI] = useState(null);
  // El dibujo usa el ancho real en píxeles para que los textos no encojan en el móvil.
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = marco.current; if (!el) return;
    const medir = () => setW(Math.max(280, Math.round(el.clientWidth - 8)));
    medir();
    const ro = new ResizeObserver(medir); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const d = useMemo(() => {
    if (!serie?.t?.length) return null;
    const t = serie.t, al = serie.a || [];
    const fin = t[t.length - 1] || 1;
    // Se dibujan las pulsaciones; si no hay (p. ej. sin banda), la potencia.
    const hayFc = (serie.fc || []).filter((x) => x > 0).length > 1;
    const esP = !hayFc && (serie.p || []).filter((x) => x > 0).length > 1;
    const fc = hayFc ? serie.fc : esP ? serie.p : [];
    const vals = fc.filter((x) => x > 0);
    let lo = vals.length ? Math.min(...vals) : 60, hi = vals.length ? Math.max(...vals) : 180;
    const g = esP ? (hi > 400 ? 100 : 50) : 10;
    lo = esP ? 0 : Math.floor((lo - 8) / 10) * 10; hi = Math.ceil((hi + 5) / g) * g;
    const x = (s) => ML + (s / fin) * (W - ML - MR);
    const y = (v) => MT + (1 - (v - lo) / (hi - lo)) * (H - MT - MB);
    let linea = '', abierto = false;
    fc.forEach((v, k) => { if (v > 0) { linea += `${abierto ? 'L' : 'M'}${x(t[k]).toFixed(1)},${y(v).toFixed(1)}`; abierto = true; } else abierto = false; });
    const alts = al.filter((v) => v != null);
    let area = null, aLo = 0, aHi = 0;
    if (alts.length > 1 && Math.max(...alts) - Math.min(...alts) >= 3) {
      aLo = Math.min(...alts); aHi = Math.max(...alts);
      const ya = (v) => H + 8 + (1 - (v - aLo) / (aHi - aLo || 1)) * (HA - 16);
      const pts = al.map((v, k) => (v != null ? `${x(t[k]).toFixed(1)},${ya(v).toFixed(1)}` : null)).filter(Boolean);
      area = `M${x(t[0])},${H + HA - 8}L${pts.join('L')}L${x(fin)},${H + HA - 8}Z`;
    }
    const paso = fin < 120 ? 10 : fin < 400 ? 60 : fin > 5400 ? 1800 : fin > 2400 ? 600 : fin > 900 ? 300 : 120;
    const marcasX = []; for (let s = 0; s <= fin; s += paso) marcasX.push(s);
    const marcasY = []; for (let v = lo; v <= hi; v += esP ? g : hi - lo > 80 ? 20 : 10) marcasY.push(v);
    return { t, fc, al, fin, lo, hi, x, y, linea, area, aLo, aHi, marcasX, marcasY, hayFc, esP, hayLinea: hayFc || esP };
  }, [serie, W]);
  if (!d) return null;
  const alto = d.area ? H + HA : H;

  const mover = (e) => {
    const r = caja.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const s = ((px - ML) / (W - ML - MR)) * d.fin;
    let k = 0; while (k < d.t.length - 1 && d.t[k + 1] <= s) k++;
    if (k < d.t.length - 1 && s - d.t[k] > d.t[k + 1] - s) k++;
    setI(px < ML - 4 || px > W - MR + 4 ? null : k);
  };

  const zonaDe = (fc) => zonas && fc > 0 ? zonas.find((z) => fc <= z.max) || zonas[4] : null;
  const ritmoEn = (k) => {
    const dd = serie.d; if (!dd) return null;
    const a = Math.max(0, k - 3), b = Math.min(dd.length - 1, k + 3);
    if (dd[a] == null || dd[b] == null || dd[b] <= dd[a]) return null;
    return ritmoTxt((d.t[b] - d.t[a]) / ((dd[b] - dd[a]) / 1000));
  };
  const zi = i != null && d.hayFc ? zonaDe(d.fc[i]) : null;
  const pctX = i != null ? (d.x(d.t[i]) / W) * 100 : 0;

  return (
    <div className="grafico-act" ref={marco} style={{ position: 'relative' }}>
      <svg ref={caja} viewBox={`0 0 ${W} ${alto}`} width="100%" role="img"
        aria-label={`${d.esP ? 'Potencia' : 'Pulsaciones'} durante ${reloj(d.fin)}${d.hayLinea ? `, entre ${Math.min(...d.fc.filter((v) => v > 0))} y ${Math.max(...d.fc.filter((v) => v > 0))} ${d.esP ? 'W' : 'ppm'}` : ''}`}
        onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setI(null)} style={{ touchAction: 'pan-y', display: 'block' }}>
        {/* Bandas de zonas */}
        {d.hayFc && zonas?.map((z) => {
          const a = Math.max(z.min, d.lo), b = Math.min(z.max + 1, d.hi);
          if (b <= a) return null;
          return (
            <g key={z.z}>
              <rect x={ML} width={W - ML - MR} y={d.y(b)} height={d.y(a) - d.y(b)} fill={z.color} opacity="0.22" />
              <text x={W - MR + 4} y={(d.y(a) + d.y(b)) / 2 + 4} fontSize="11" fill="#4B5563">Z{z.z}</text>
            </g>
          );
        })}
        {d.marcasY.map((v) => (
          <g key={v}>
            <line x1={ML} x2={W - MR} y1={d.y(v)} y2={d.y(v)} stroke="#111" strokeOpacity="0.08" />
            <text x={ML - 6} y={d.y(v) + 4} fontSize="11" fill="#4B5563" textAnchor="end">{v}</text>
          </g>
        ))}
        {d.marcasX.map((s) => <text key={s} x={d.x(s)} y={H - 6} fontSize="11" fill="#4B5563" textAnchor="middle">{reloj(s)}</text>)}
        {d.esP && <text x={W - MR + 4} y={MT + 10} fontSize="11" fill="#4B5563">W</text>}
        {d.hayLinea && <path d={d.linea} fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {d.area && <>
          <path d={d.area} fill="#9CA3AF" opacity="0.45" />
          <text x={ML - 6} y={H + 18} fontSize="11" fill="#4B5563" textAnchor="end">{Math.round(d.aHi)}</text>
          <text x={ML - 6} y={H + HA - 8} fontSize="11" fill="#4B5563" textAnchor="end">{Math.round(d.aLo)}</text>
          <text x={W - MR + 4} y={H + HA / 2 + 4} fontSize="11" fill="#4B5563">m</text>
        </>}
        {i != null && <>
          <line x1={d.x(d.t[i])} x2={d.x(d.t[i])} y1={MT} y2={alto - (d.area ? 8 : MB)} stroke="#111" strokeOpacity="0.5" />
          {d.fc[i] > 0 && <circle cx={d.x(d.t[i])} cy={d.y(d.fc[i])} r="5" fill={zi?.color || '#111'} stroke="#fff" strokeWidth="2" />}
        </>}
      </svg>
      {i != null && (
        <div className="grafico-tip" style={{ left: `${Math.min(Math.max(pctX, 18), 82)}%` }}>
          <b>{reloj(d.t[i])}</b>
          {d.hayFc && d.fc[i] > 0 && <span>{d.fc[i]} ppm{zi ? ` · Z${zi.z} ${zi.nombre}` : ''}</span>}
          {serie.p?.[i] != null && <span>{serie.p[i]} W{serie.c?.[i] ? ` · ${serie.c[i]} rpm` : ''}</span>}
          {ritmoEn(i) && <span>{ritmoEn(i)}</span>}
          {d.al[i] != null && d.area && <span>{Math.round(d.al[i])} m</span>}
        </div>
      )}
    </div>
  );
}
