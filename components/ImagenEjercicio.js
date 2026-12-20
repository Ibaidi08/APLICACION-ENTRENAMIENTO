'use client';
import { useEffect, useRef } from 'react';
import { TIPO } from '@/lib/tiposEjercicio';
import { svgPose, poseEn, VISTA } from '@/lib/modelo';
import { modeloDe } from '@/lib/modelos';

// Posición fija más representativa: la final en los de ida y vuelta, la primera en los de bucle.
export const poseFija = (m, cual = 'final') => (cual === 'inicial' || m.bucle ? m.k[0] : m.k[m.k.length - 1]);

// El mismo muñeco para todos los ejercicios de la biblioteca, animado mientras se ve en pantalla.
// Los ejercicios propios sin modelo enseñan su foto, si la tienen, o un icono.
export default function ImagenEjercicio({ ejercicio, alto = 140, animar = true, pose }) {
  const m = modeloDe(ejercicio?.nombre);
  const ref = useRef(null);

  useEffect(() => {
    const svg = ref.current;
    if (!m || !svg) return;
    const quieto = !animar || pose || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (quieto) { svg.innerHTML = svgPose(m, pose ? poseFija(m, pose) : poseFija(m)); return; }
    let raf = 0; let visible = false; let t0 = null; let ultimo = 0;
    const paso = (t) => {
      if (t0 === null) t0 = t;
      if (t - ultimo > 30) { svg.innerHTML = svgPose(m, poseEn(m, t - t0)); ultimo = t; }
      raf = requestAnimationFrame(paso);
    };
    svg.innerHTML = svgPose(m, poseEn(m, 0));
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !visible) { visible = true; raf = requestAnimationFrame(paso); }
      else if (!en.isIntersecting && visible) { visible = false; cancelAnimationFrame(raf); }
    });
    io.observe(svg);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [m, animar, pose]);

  if (m) {
    return (
      <div className="ej-img modelo" style={{ height: alto }}>
        <svg ref={ref} viewBox={VISTA} role="img" aria-label={`${ejercicio.nombre}: animación del movimiento`} preserveAspectRatio="xMidYMid meet" />
      </div>
    );
  }
  const foto = ejercicio?.imagenes?.[0];
  if (foto) {
    return (
      <div className="ej-img" style={{ height: alto }}>
        <img src={foto} alt={ejercicio.nombre} loading="lazy" />
      </div>
    );
  }
  const color = TIPO[ejercicio?.tipo]?.color || '#9CA3AF';
  return (
    <div className="ej-img vacia" style={{ height: alto, background: `${color}22`, color }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" /></svg>
    </div>
  );
}
