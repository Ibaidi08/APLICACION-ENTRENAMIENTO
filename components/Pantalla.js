'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import Marca from '@/components/Marca';

const I = {
  inicio: <path d="M3 11l9-7 9 7v9H3z" />,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  pesa: <path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" />,
  salud: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
};
const Icono = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{d}</svg>
);

export default function Pantalla({ titulo, subtitulo, volver, children, perfil }) {
  const ruta = usePathname();
  const [menu, setMenu] = useState(false);
  const tabs = [
    ['/', 'Inicio', I.inicio],
    ['/calendario', 'Calendario', I.cal],
    ['/entrenar', 'Entrenar', I.pesa],
    ['/wellness', 'Wellness', I.salud],
  ];
  return (
    <div className="app">
      <header className="cab">
        <div className="fila" style={{ gap: 10 }}>
          {volver && (
            <Link href={volver} className="icono-btn" aria-label="Volver">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </Link>
          )}
          <div>
            {subtitulo && <div className="sub">{subtitulo}</div>}
            <h1>{titulo}</h1>
          </div>
        </div>
        <button className="icono-btn" aria-label="Abrir menú" onClick={() => setMenu(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </header>
      <main className="contenido">{children}</main>
      <nav className="barra">
        <span className="marca-app solo-esc"><Marca tam={19} logo tamLogo={42} /></span>
        {tabs.map(([href, txt, ic]) => (
          <Link key={href} href={href} className={ruta === href ? 'activo' : ''}>
            <Icono d={ic} />{txt}
          </Link>
        ))}
        <Link href="/cardio" className={`solo-esc ${ruta === '/cardio' ? 'activo' : ''}`}><Icono d={<path d="M3 12h4l2-5 4 10 2-5h6" />} />Cardio</Link>
        <Link href="/antropometria" className={`solo-esc ${ruta === '/antropometria' ? 'activo' : ''}`}><Icono d={<><circle cx="12" cy="4.5" r="2.2" /><path d="M8 9h8l-1 6h-2l-.5 6h-1L11 15H9z" /></>} />Mi cuerpo</Link>
        <Link href="/tests" className={`solo-esc ${ruta === '/tests' ? 'activo' : ''}`}><Icono d={<><path d="M9 4h6v3H9z" /><path d="M7 5H5v16h14V5h-2" /><path d="M8 13l3 3 5-6" /></>} />Mis tests</Link>
        <Link href="/ejercicios" className={`solo-esc ${ruta === '/ejercicios' ? 'activo' : ''}`}><Icono d={<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>} />Ejercicios</Link>
        <Link href="/lesiones" className={`solo-esc ${ruta === '/lesiones' ? 'activo' : ''}`}><Icono d={<path d="M12 5v14M5 12h14" />} />Mis lesiones</Link>
        <Link href="/perfil" className={`solo-esc ${ruta === '/perfil' ? 'activo' : ''}`}><Icono d={<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>} />Mis datos</Link>
        {perfil?.rol === 'entrenador' && (
          <Link href="/entrenador" className="solo-esc"><Icono d={<path d="M4 6h16M4 12h10M4 18h7" />} />Creador de rutinas</Link>
        )}
      </nav>
      {menu && (
        <div className="velo" onClick={() => setMenu(false)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <div className="fila entre"><Marca tam={19} claro={false} logo tamLogo={42} />
              <button className="icono-btn" aria-label="Cerrar menú" onClick={() => setMenu(false)}>✕</button></div>
            <Link href="/calendario">Calendario</Link>
            <Link href="/entrenar">Fuerza, cardio y movilidad</Link>
            <Link href="/cardio">Cardio por zonas</Link>
            <Link href="/tests">Mis tests</Link>
            <Link href="/antropometria">Mi cuerpo (antropometría)</Link>
            <Link href="/wellness">Wellness diario</Link>
            <Link href="/ejercicios">Biblioteca de ejercicios</Link>
            <Link href="/lesiones">Mis lesiones</Link>
            <Link href="/perfil">Mis datos</Link>
            {perfil?.rol === 'entrenador' && <Link href="/entrenador" className="btn">Creador de rutinas</Link>}
            <button className="btn sec" onClick={async () => { await supabase.auth.signOut(); location.href = '/login'; }}>Cerrar sesión</button>
          </div>
        </div>
      )}
    </div>
  );
}
