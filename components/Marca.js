// Logotipo de texto: ATLAS con letra de plantilla militar y "Pulse" con letra digital en turquesa.
export default function Marca({ tam = 28, claro = true, logo = false, tamLogo }) {
  const t = Math.round(tam);
  const turq = claro ? '#2DD4BF' : '#0F766E';
  return (
    <span className="marca-txt" style={{ display: 'inline-flex', alignItems: 'center', gap: Math.round(t * 0.35) }}>
      {logo && (
        <img src="/logo-atlas.png" alt="" width={tamLogo || t * 1.8} height={tamLogo || t * 1.8}
          style={{ borderRadius: Math.round((tamLogo || t * 1.8) * 0.22), display: 'block' }} />
      )}
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: Math.round(t * 0.3), lineHeight: 1, whiteSpace: 'nowrap' }}>
        <span style={{ fontFamily: "'Black Ops One', Impact, sans-serif", fontSize: t, letterSpacing: '0.06em', color: claro ? '#FFFFFF' : '#111111' }}>ATLAS</span>
        <span style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, fontSize: Math.round(t * 0.55), letterSpacing: '0.08em', color: turq, borderLeft: `2px solid ${turq}`, paddingLeft: Math.round(t * 0.3) }}>Pulse</span>
      </span>
    </span>
  );
}
