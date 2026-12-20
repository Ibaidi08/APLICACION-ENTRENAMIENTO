'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const RUTAS_DATOS = [['/perfil', 'Perfil'], ['/antropometria', 'Mi cuerpo'], ['/tests', 'Mis tests'], ['/lesiones', 'Mis lesiones'], ['/informe', 'Informe PDF']];

// Pestañas de "Mis datos": perfil, antropometría, tests y lesiones.
export default function NavDatos() {
  const ruta = usePathname();
  const caja = useRef(null);
  useEffect(() => { const n = caja.current?.querySelector('nav'); const a = n?.querySelector('.activo'); if (a) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; }, [ruta]);
  return (
    <div className="fila" ref={caja}>
      <nav className="pestanas" aria-label="Mis datos">
        {RUTAS_DATOS.map(([href, txt]) => (
          <Link key={href} href={href} className={ruta === href ? 'activo' : ''} aria-current={ruta === href ? 'page' : undefined}>{txt}</Link>
        ))}
      </nav>
    </div>
  );
}
