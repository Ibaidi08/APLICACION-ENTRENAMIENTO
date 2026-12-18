'use client';
import { useEffect, useRef, useState } from 'react';

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const desdeIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const may = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Selector de fecha propio (el nativo funciona mal en Safari). value/onChange en formato AAAA-MM-DD.
export function CampoFecha({ etiqueta, value, onChange, rapidos = true }) {
  const [abierto, setAbierto] = useState(false);
  const sel = value ? desdeIso(value) : null;
  const [mes, setMes] = useState(() => { const b = sel || new Date(); return new Date(b.getFullYear(), b.getMonth(), 1); });
  const caja = useRef(null);

  useEffect(() => {
    if (!abierto) return;
    const b = sel || new Date(); setMes(new Date(b.getFullYear(), b.getMonth(), 1));
    const fuera = (e) => { if (caja.current && !caja.current.contains(e.target)) setAbierto(false); };
    const esc = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);

  const hoy = new Date();
  const primero = (mes.getDay() + 6) % 7;
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celdas = [...Array(primero).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const elegir = (d) => { onChange(iso(d)); setAbierto(false); };
  const texto = sel ? may(sel.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })) : 'Elegir fecha';

  return (
    <div className="campo" ref={caja}>
      {etiqueta && <span>{etiqueta}</span>}
      <button type="button" className="campo-btn" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        {texto}
      </button>
      {abierto && (
        <div className="cal-pop" role="dialog" aria-label="Elegir fecha">
          <div className="fila entre">
            <button type="button" className="cal-nav" aria-label="Mes anterior" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}>‹</button>
            <strong>{may(mes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(' de ', ' '))}</strong>
            <button type="button" className="cal-nav" aria-label="Mes siguiente" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}>›</button>
          </div>
          <div className="cal-rejilla">
            {DIAS.map((d) => <span key={d} className="cal-dia-sem">{d}</span>)}
            {celdas.map((d, i) => {
              if (!d) return <span key={i} />;
              const f = new Date(mes.getFullYear(), mes.getMonth(), d);
              const esSel = sel && iso(f) === iso(sel);
              const esHoy = iso(f) === iso(hoy);
              return <button type="button" key={i} className={`cal-dia${esSel ? ' sel' : ''}${esHoy ? ' hoy' : ''}`} onClick={() => elegir(f)}>{d}</button>;
            })}
          </div>
          {rapidos && (
            <div className="fila" style={{ gap: 6 }}>
              <button type="button" className="chip" onClick={() => elegir(new Date())}>Hoy</button>
              <button type="button" className="chip" onClick={() => { const d = new Date(); d.setDate(d.getDate() + 1); elegir(d); }}>Mañana</button>
              <button type="button" className="chip" onClick={() => { const d = new Date(); d.setDate(d.getDate() + 7); elegir(d); }}>En una semana</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Selector de hora con dos desplegables (hora y minutos de 5 en 5). value/onChange en formato HH:MM o ''.
export function CampoHora({ etiqueta, value, onChange }) {
  const [h, m] = value ? value.slice(0, 5).split(':') : ['', ''];
  const poner = (nh, nm) => onChange(nh === '' ? '' : `${nh}:${nm || '00'}`);
  return (
    <div className="campo">
      {etiqueta && <span>{etiqueta}</span>}
      <div className="fila" style={{ gap: 6 }}>
        <select aria-label="Hora" value={h} onChange={(e) => poner(e.target.value, m)} style={{ flex: 1 }}>
          <option value="">Sin hora</option>
          {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((x) => <option key={x} value={x}>{x} h</option>)}
        </select>
        <select aria-label="Minutos" value={m} disabled={h === ''} onChange={(e) => poner(h, e.target.value)} style={{ flex: 1 }}>
          {Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0')).map((x) => <option key={x} value={x}>{x} min</option>)}
        </select>
      </div>
    </div>
  );
}
