'use client';
// Silueta de frente dibujada con las medidas de la persona y somatocarta de Heath-Carter.

// Curva suave que pasa por los puntos (Catmull-Rom → Bézier)
function suave(p, cerrar = false) {
  const pts = cerrar ? [p[p.length - 1], ...p, p[0], p[1]] : [p[0], ...p, p[p.length - 1]];
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return cerrar ? d + 'Z' : d;
}
const espejo = (pts, cx) => pts.map(([x, y]) => [2 * cx - x, y]);

export function Silueta({ d = {}, perfil, meso, grasa, alto = 380 }) {
  const mujer = perfil?.sexo === 'mujer';
  const talla = Number(d.talla) || (mujer ? 165 : 177);
  const peso = Number(d.peso) || (mujer ? 60 : 75);
  const H = 340; const k = H / talla; const cx = 110; const top = 20;
  const y = (f) => top + f * H;
  // Anchuras frontales (cm → px). Si falta un perímetro, se estima por el IMC.
  const imc = peso / (talla / 100) ** 2;
  const est = (base) => base * (0.75 + imc / 90);
  const w = (girth, fac, def) => ((Number(girth) || def) / Math.PI) * fac * k;
  const hombros = talla * (mujer ? 0.215 : 0.235) * (1 + ((meso ?? 4) - 4) * 0.025) * k * (0.9 + imc / 220);
  const cintura = w(d.cintura, 1.22, est(mujer ? 72 : 82));
  const cadera = w(d.cadera, 1.18, est(mujer ? 98 : 96));
  const pecho = Math.max(cintura * 1.06, hombros * 0.92);
  const brazo = w(d.brazo_c || d.brazo_r, 1.0, est(mujer ? 27 : 32));
  const muslo = w(d.muslo, 1.05, est(mujer ? 54 : 54));
  const gemelo = w(d.pierna, 1.0, est(mujer ? 35 : 37));
  const cuello = w(d.cuello, 1.0, mujer ? 32 : 38);
  const cabeza = talla * 0.075 * k;

  // Tronco (mitad derecha y espejo)
  const der = [
    [cx + cuello / 2, y(0.145)], [cx + hombros / 2 - 6, y(0.175)], [cx + hombros / 2, y(0.205)],
    [cx + pecho / 2, y(0.255)], [cx + (pecho + cintura) / 4, y(0.33)], [cx + cintura / 2, y(0.395)], [cx + cadera / 2, y(0.49)], [cx + cadera / 2 - 2, y(0.535)],
  ];
  const tronco = suave([...der, [cx, y(0.545)], ...espejo(der, cx).reverse()], true);
  // Piernas
  const pierna = (lado) => {
    const c = cx + lado * (cadera / 4 + 1);
    const ext = [[c + lado * muslo / 2, y(0.53)], [c + lado * muslo / 2, y(0.6)], [c + lado * muslo * 0.36, y(0.71)], [c + lado * gemelo / 2, y(0.79)], [c + lado * gemelo * 0.3, y(0.93)], [c + lado * gemelo * 0.42, y(0.985)]];
    const int = [[c - lado * gemelo * 0.1, y(0.985)], [c - lado * gemelo * 0.18, y(0.93)], [c - lado * gemelo * 0.42, y(0.79)], [c - lado * muslo * 0.3, y(0.71)], [c - lado * muslo * 0.48, y(0.6)], [cx + lado * 1, y(0.545)]];
    return suave([...ext, ...int], true);
  };
  // Brazos
  const brazoP = (lado) => {
    const s = cx + lado * (hombros / 2 - 3);
    const ext = [[s + lado * 4, y(0.19)], [s + lado * (brazo * 0.55 + 4), y(0.25)], [s + lado * (brazo * 0.5 + 8), y(0.33)], [s + lado * (brazo * 0.38 + 12), y(0.4)], [s + lado * (brazo * 0.3 + 16), y(0.47)], [s + lado * 18, y(0.52)]];
    const int = [[s + lado * 10, y(0.52)], [s + lado * (16 - brazo * 0.3), y(0.47)], [s + lado * (13 - brazo * 0.36), y(0.4)], [s + lado * (9 - brazo * 0.42), y(0.33)], [s - lado * (brazo * 0.3 - 6), y(0.26)]];
    return suave([...ext, ...int], true);
  };
  const tono = grasa == null ? 0.35 : Math.min(0.7, Math.max(0.15, grasa / 40));
  return (
    <svg viewBox={`0 0 220 ${H + 40}`} height={alto} role="img" aria-label="Silueta dibujada con las medidas" style={{ display: 'block', margin: '0 auto', maxWidth: '100%' }}>
      <defs>
        <linearGradient id="cuerpoG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2DD4BF" stopOpacity={0.55} />
          <stop offset="1" stopColor="#0F766E" stopOpacity={0.35 + tono / 2} />
        </linearGradient>
      </defs>
      <g fill="url(#cuerpoG)" stroke="#2DD4BF" strokeWidth="1.6" strokeLinejoin="round">
        <path d={brazoP(1)} /><path d={brazoP(-1)} />
        <path d={pierna(1)} /><path d={pierna(-1)} />
        <path d={tronco} />
        <rect x={cx - cuello / 2} y={y(0.11)} width={cuello} height={y(0.16) - y(0.11)} rx={cuello / 3} />
        <ellipse cx={cx} cy={top + cabeza * 0.75} rx={cabeza * 0.4} ry={cabeza * 0.55} />
      </g>
      {/* líneas de medida */}
      <g stroke="#fff" strokeOpacity=".35" strokeDasharray="3 3" strokeWidth="1">
        {d.cintura && <line x1={cx - cintura / 2 - 6} x2={cx + cintura / 2 + 6} y1={y(0.395)} y2={y(0.395)} />}
        {d.cadera && <line x1={cx - cadera / 2 - 6} x2={cx + cadera / 2 + 6} y1={y(0.49)} y2={y(0.49)} />}
      </g>
    </svg>
  );
}

// Somatocarta: X = ecto − endo, Y = 2·meso − (endo + ecto)
export function Somatocarta({ puntos = [], alto = 320 }) {
  const W = 320, Hh = 340, ox = 160, oy = 205, s = 11; // 1 unidad = 11 px
  const P = (x, yv) => [ox + x * s, oy - yv * s];
  const vEndo = P(-8, -8), vEcto = P(8, -8), vMeso = P(0, 15);
  const lado = Math.hypot(vMeso[0] - vEndo[0], vMeso[1] - vEndo[1]);
  const arco = (b, R) => `A${R},${R} 0 0 1 ${b[0]},${b[1]}`;
  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} height={alto} role="img" aria-label="Somatocarta" style={{ display: 'block', margin: '0 auto', maxWidth: '100%' }}>
      <path d={`M${vEndo[0]},${vEndo[1]} ${arco(vMeso, lado * 1.15)} ${arco(vEcto, lado * 1.15)} ${arco(vEndo, lado * 1.4)}`} fill="#fff" stroke="#B8C4C2" strokeWidth="1.5" />
      <g stroke="#C9D3D2" strokeWidth="1">
        <line x1={ox} y1={oy} x2={vMeso[0]} y2={vMeso[1]} /><line x1={ox} y1={oy} x2={vEndo[0]} y2={vEndo[1]} /><line x1={ox} y1={oy} x2={vEcto[0]} y2={vEcto[1]} />
      </g>
      <g fontFamily="Inter, sans-serif" fontSize="11" fontWeight="700" fill="#4B5563" textAnchor="middle">
        <text x={vMeso[0]} y={vMeso[1] - 6}>MESOMORFO</text>
        <text x={vEndo[0] - 4} y={vEndo[1] + 34}>ENDOMORFO</text>
        <text x={vEcto[0] + 4} y={vEcto[1] + 34}>ECTOMORFO</text>
      </g>
      {puntos.map((p, i) => {
        const [x, yv] = P(Math.max(-9, Math.min(9, p.x)), Math.max(-10, Math.min(16, p.y)));
        const ultimo = i === puntos.length - 1;
        return <g key={i}>
          <circle cx={x} cy={yv} r={ultimo ? 7 : 4} fill={ultimo ? '#2DD4BF' : '#9CA3AF'} stroke="#111" strokeWidth={ultimo ? 2 : 1} />
          {ultimo && <text x={x + 10} y={yv - 8} fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif" fill="#111">{p.etiqueta}</text>}
        </g>;
      })}
    </svg>
  );
}
