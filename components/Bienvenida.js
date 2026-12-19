'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Marca from '@/components/Marca';

// Pantalla de bienvenida (móvil y ordenador): se ve una vez cada vez que se abre la app.
export default function Bienvenida() {
  const ruta = usePathname();
  const [fase, setFase] = useState('ver'); // ver → saliendo → fuera
  useEffect(() => {
    if (sessionStorage.getItem('bienvenida') || ruta === '/login') { setFase('fuera'); return; }
    sessionStorage.setItem('bienvenida', '1');
    const a = setTimeout(() => setFase('saliendo'), 2300);
    const b = setTimeout(() => setFase('fuera'), 2900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (fase === 'fuera') return null;
  return (
    <div className={`bienvenida ${fase === 'saliendo' ? 'saliendo' : ''}`} onClick={() => setFase('fuera')} aria-hidden="true">
      <img src="/atlas-grande.jpg" alt="" className="bv-atlas" />
      <div className="bv-texto">
        <Marca tam={38} />
        <svg className="bv-pulso" viewBox="0 0 240 40" fill="none" stroke="#2DD4BF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 20h70l10-14 14 28 12-34 12 34 10-14h112" />
        </svg>
        <p className="login-frase">Sostén tu mundo.<br /><span>Entrena con cabeza.</span></p>
      </div>
    </div>
  );
}
