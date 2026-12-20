'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pantalla from '@/components/Pantalla';
import NavDatos from '@/components/NavDatos';
import { useSesion } from '@/components/useSesion';
import { supabase, hoyISO } from '@/lib/supabase';
import Informe, { APARTADOS } from '@/components/Informe';

export default function PaginaInforme() {
  const { perfil } = useSesion();
  const [cliente, setCliente] = useState(null);
  const [idCliente, setIdCliente] = useState(undefined);
  const [ver, setVer] = useState(Object.fromEntries(APARTADOS.map(([k]) => [k, true])));
  const [notas, setNotas] = useState('');

  useEffect(() => { setIdCliente(new URLSearchParams(location.search).get('cliente') || null); }, []);
  useEffect(() => {
    if (!perfil || idCliente === undefined) return;
    if (!idCliente || idCliente === perfil.id) { setCliente(perfil); return; }
    supabase.from('profiles').select('*').eq('id', idCliente).single().then(({ data }) => setCliente(data || perfil));
  }, [perfil, idCliente]);
  useEffect(() => {
    if (cliente) document.title = `Informe ${cliente.nombre || ''} ${hoyISO()}`.trim();
    return () => { document.title = 'ATLAS Pulse'; };
  }, [cliente]);

  const esEntrenador = perfil?.rol === 'entrenador';
  const ajeno = cliente && perfil && cliente.id !== perfil.id;
  return (
    <Pantalla titulo="Informe en PDF" subtitulo={ajeno ? cliente.nombre : 'Tu informe de seguimiento'} volver={ajeno ? '/entrenador' : undefined} perfil={perfil}>
      {!ajeno && <div className="no-print"><NavDatos /></div>}
      <section className="tarjeta no-print inf-opciones">
        <div className="fila entre" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div><h2>Qué incluir</h2><span className="peq">Se abre la ventana de imprimir: elige «Guardar como PDF». En el iPhone, toca Compartir en esa ventana para guardarlo o enviarlo.</span></div>
          <button type="button" className="btn" style={{ minWidth: 200 }} onClick={() => window.print()} disabled={!cliente}>Descargar PDF</button>
        </div>
        <div className="chips">
          {APARTADOS.filter(([k]) => k !== 'notas' || esEntrenador).map(([k, t]) => (
            <button type="button" key={k} className={`chip ${ver[k] ? 'on' : ''}`} aria-pressed={ver[k]} onClick={() => setVer({ ...ver, [k]: !ver[k] })}>{ver[k] ? '✓ ' : ''}{t}</button>
          ))}
        </div>
        {esEntrenador && ver.notas && <label>Notas del entrenador (salen al final del informe)<textarea rows={3} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Conclusiones, objetivos para el próximo bloque, recomendaciones…" /></label>}
        {ajeno && <Link href="/entrenador" className="enlace peq">← Volver al creador</Link>}
      </section>
      {cliente && <Informe key={cliente.id} usuario={cliente} autor={perfil} ver={ver} notas={notas} />}
    </Pantalla>
  );
}
