'use client';
import { useEffect, useState } from 'react';
import { TIPO } from '@/lib/tiposEjercicio';

// Alterna las dos fotos (posición inicial y final) para que se vea el movimiento.
export default function ImagenEjercicio({ ejercicio, alto = 140, animar = true }) {
  const imgs = ejercicio?.imagenes || [];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!animar || imgs.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % imgs.length), 1000);
    return () => clearInterval(t);
  }, [animar, imgs.length]);
  const color = TIPO[ejercicio?.tipo]?.color || '#9CA3AF';
  if (!imgs.length) {
    return (
      <div className="ej-img vacia" style={{ height: alto, background: `${color}22`, color }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" /></svg>
      </div>
    );
  }
  return (
    <div className="ej-img" style={{ height: alto }}>
      {imgs.map((src, k) => (
        <img key={src} src={src} alt={k === 0 ? `${ejercicio.nombre}: posición inicial` : `${ejercicio.nombre}: posición final`} loading="lazy"
          style={{ opacity: k === i ? 1 : 0 }} />
      ))}
    </div>
  );
}
