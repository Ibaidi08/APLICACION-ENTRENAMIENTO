'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const RUTAS_ENTRENO = [['/entrenar', 'Fuerza'], ['/movilidad', 'Movilidad'], ['/cardio', 'Cardio']];

// Pestañas de "Entrenamiento": fuerza, movilidad y cardio.
export default function NavEntreno() {
  const ruta = usePathname();
  return (
    <div className="fila">
      <nav className="pestanas" aria-label="Entrenamiento">
        {RUTAS_ENTRENO.map(([href, txt]) => (
          <Link key={href} href={href} className={ruta === href ? 'activo' : ''} aria-current={ruta === href ? 'page' : undefined}>{txt}</Link>
        ))}
      </nav>
    </div>
  );
}
