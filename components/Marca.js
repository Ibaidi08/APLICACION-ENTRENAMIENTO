// Logotipo de texto: ATLAS en mayúsculas gruesas y "Pulse" a pincel en turquesa.
export default function Marca({ tam = 28, claro = true, logo = false, tamLogo }) {
  const t = Math.round(tam);
  return (
    <span className="marca-txt" style={{ display: 'inline-flex', alignItems: 'center', gap: Math.round(t * 0.35) }}>
      {logo && (
        <img src="/logo-atlas.png" alt="" width={tamLogo || t * 1.8} height={tamLogo || t * 1.8}
          style={{ borderRadius: Math.round((tamLogo || t * 1.8) * 0.22), display: 'block' }} />
      )}
      <span style={{ position: 'relative', display: 'inline-block', paddingBottom: Math.round(t * 0.42), paddingRight: Math.round(t * 0.3), lineHeight: 1 }}>
        <span style={{ fontFamily: 'Anton, Impact, sans-serif', fontSize: t * 1.2, letterSpacing: '0.04em', color: claro ? '#FFFFFF' : '#111111', display: 'inline-block', transform: 'skewX(-8deg)' }}>ATLAS</span>
        <span style={{ position: 'absolute', right: 0, bottom: 0, fontFamily: "'Kaushan Script', cursive", fontSize: t * 0.9, color: claro ? '#2DD4BF' : '#0F766E', transform: 'rotate(-6deg)', lineHeight: 1 }}>Pulse</span>
      </span>
    </span>
  );
}
