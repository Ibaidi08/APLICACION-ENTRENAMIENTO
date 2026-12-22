'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, hoyISO } from '@/lib/supabase';
import { zonasSesion } from '@/lib/zonas';
import { objetivoDia, sumar } from '@/lib/nutricion';
import { calcular } from '@/lib/antropometria';
import { objetivoDeDieta } from '@/lib/dieta';

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const e1rm = (s) => (s.kg && s.reps ? s.kg * (1 + (Number(s.reps) + Number(s.rir || 0)) / 30) : 0);
const C = 2 * Math.PI * 42;

// Barra de inicio: datos de progreso que van cambiando solos. Al tocarla, abre Progreso.
export default function HeroProgreso({ usuario, semana = [] }) {
  const [datos, setDatos] = useState(null);
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (!usuario?.id) return;
    const hace = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
    Promise.all([
      supabase.from('sesiones').select('*, sesion_ejercicios(nombre, series_hechas(*))').eq('usuario_id', usuario.id).gte('fecha', hace(56)).lte('fecha', hoyISO()).order('fecha'),
      supabase.from('wellness').select('*').eq('usuario_id', usuario.id).gte('fecha', hace(7)),
      supabase.from('tests_resultados').select('*').eq('usuario_id', usuario.id).like('test', 'antropo_%').order('fecha'),
      supabase.from('comidas').select('kcal, prot').eq('usuario_id', usuario.id).eq('fecha', hoyISO()),
      supabase.from('dietas').select('plan').eq('usuario_id', usuario.id).order('creado', { ascending: false }).limit(1),
    ]).then(([s, w, a, c, d]) => setDatos({ ses: s.data || [], well: w.data || [], antro: a.data || [], comidas: c.data || [], dieta: d.data?.[0]?.plan || null }));
  }, [usuario?.id]);

  // Diapositivas
  const hechasSem = semana.filter((s) => s.completada).length;
  const pct = semana.length ? Math.round((hechasSem / semana.length) * 100) : 0;
  const lista = [{ titulo: 'Cumplimiento semanal', valor: `${hechasSem} de ${semana.length} sesiones`, anillo: pct, texto: `${pct}%` }];
  if (datos) {
    const hoy = new Date(hoyISO() + 'T12:00');
    const dias = (f) => (hoy - new Date(f + 'T12:00')) / 86400000;
    const hechas = datos.ses.filter((s) => s.completada);
    const carga = (n) => hechas.filter((s) => dias(s.fecha) < n).reduce((a, s) => a + (s.rpe || 0) * (s.duracion_min || 0), 0);
    const aguda = carga(7); const cronica = carga(28) / 4;
    const primera = hechas.filter((s) => s.rpe && s.duracion_min).reduce((m, s) => (s.fecha < m ? s.fecha : m), '9999');
    const historial = primera === '9999' ? 0 : dias(primera);
    if (cronica > 0 && historial >= 21) {
      const r = aguda / cronica;
      lista.push({ titulo: 'Ratio agudo:crónico', valor: r < 0.8 ? 'Carga baja: puedes subir' : r <= 1.3 ? 'Zona óptima' : r <= 1.5 ? 'Precaución' : 'Baja la carga', anillo: Math.min(100, (r / 2) * 100), texto: r.toFixed(2).replace('.', ','), color: r < 0.8 ? '#60A5FA' : r <= 1.3 ? '#2DD4BF' : r <= 1.5 ? '#F59E0B' : '#EF4444' });
    }
    // Mejor progreso de fuerza (1RM estimado) en 8 semanas
    const porEj = {};
    hechas.forEach((s) => (s.sesion_ejercicios || []).forEach((e) => { const m = Math.max(0, ...(e.series_hechas || []).map(e1rm)); if (m) (porEj[e.nombre] ||= []).push(m); }));
    const mejoras = Object.entries(porEj).filter(([, v]) => v.length >= 2).map(([n, v]) => [n, Math.round(v[v.length - 1]), ((v[v.length - 1] - v[0]) / v[0]) * 100]).sort((a, b) => b[2] - a[2]);
    if (mejoras.length) { const [n, kg, p] = mejoras[0]; lista.push({ titulo: `1RM estimado · ${n}`, valor: `${p >= 0 ? '+' : ''}${Math.round(p)} % en 8 semanas`, grande: `${kg} kg` }); }
    // Cardio de la semana
    const cardio = hechas.filter((s) => s.tipo === 'cardio' && dias(s.fecha) < 7).reduce((acc, s) => zonasSesion(s).map((v, k) => acc[k] + v), [0, 0, 0, 0, 0]);
    const tot = cardio.reduce((a, b) => a + b, 0);
    if (tot > 0) { const suave = Math.round(((cardio[0] + cardio[1]) / tot) * 100); lista.push({ titulo: 'Cardio últimos 7 días', valor: `${suave}% suave (Z1–Z2) · objetivo ~80%`, grande: `${Math.round(tot)} min` }); }
    // Wellness
    if (datos.well.length) { const m = datos.well.reduce((a, w) => a + w.fatiga + w.sueno + w.dolor + w.estres + w.animo, 0) / datos.well.length; lista.push({ titulo: 'Wellness medio (7 días)', valor: m >= 18 ? 'Buen estado' : m >= 15 ? 'Normal' : 'Revisa descanso y carga', anillo: (m / 25) * 100, texto: Math.round(m) }); }
    // Nutrición de hoy
    const ua = datos.antro[datos.antro.length - 1];
    const gr = ua ? calcular(ua.datos, usuario).grasa : null;
    const od = usuario?.nutricion?.usar_dieta === false ? null : objetivoDeDieta(datos.dieta, hoyISO());
    const obj = od || objetivoDia(usuario, datos.ses.filter((s) => s.fecha === hoyISO()), gr ? Math.round(gr * 10) / 10 : null);
    if (obj && datos.comidas.length) { const t = sumar(datos.comidas); lista.push({ titulo: 'Nutrición de hoy', valor: `${Math.round(t.kcal)} de ${obj.kcal} kcal · ${Math.round(t.prot)} de ${obj.prot} g de proteína`, anillo: Math.min(100, (t.kcal / obj.kcal) * 100), texto: `${Math.round((t.kcal / obj.kcal) * 100)}%`, color: t.kcal > obj.kcal * 1.05 ? '#FB923C' : '#2DD4BF' }); }
    // Peso
    const pesos = datos.antro.filter((a) => a.datos?.peso);
    if (pesos.length) { const u = pesos[pesos.length - 1].datos.peso; const dif = pesos.length > 1 ? u - pesos[0].datos.peso : null; lista.push({ titulo: 'Peso', valor: dif != null ? `${dif > 0 ? '+' : ''}${Math.round(dif * 10) / 10} kg desde la primera valoración` : 'Última valoración', grande: `${u} kg` }); }
  }

  useEffect(() => {
    if (pausa || lista.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % lista.length), 4000);
    return () => clearInterval(t);
  }, [pausa, lista.length]);
  const d = lista[i % lista.length];

  return (
    <Link href="/progreso" className="hero hero-prog" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} aria-label="Ver mi progreso con gráficas">
      <div className="fila" style={{ gap: 16, minHeight: 92 }} key={i}>
        {d.anillo != null ? (
          <svg width="92" height="92" viewBox="0 0 100 100" aria-hidden="true" style={{ flex: 'none' }}>
            <circle cx="50" cy="50" r="42" fill="none" stroke="#262626" strokeWidth="10" />
            <circle cx="50" cy="50" r="42" fill="none" stroke={d.color || '#2DD4BF'} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(C * d.anillo) / 100} ${C}`} transform="rotate(-90 50 50)" className="hero-anillo" />
            <text x="50" y="57" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{d.texto}</text>
          </svg>
        ) : (
          <div className="hero-grande">{d.grande}</div>
        )}
        <div className="hero-txt" style={{ flex: 1, minWidth: 0 }}>
          <div className="sub">{d.titulo}</div>
          <div style={{ fontFamily: 'Space Grotesk', fontSize: 19, fontWeight: 600 }}>{d.valor}</div>
        </div>
        <span className="hero-ver">Ver gráficas →</span>
      </div>
      {lista.length > 1 && (
        <div className="hero-puntos">
          {lista.map((_, k) => <button type="button" key={k} aria-label={`Dato ${k + 1}`} className={k === i % lista.length ? 'on' : ''} onClick={(e) => { e.preventDefault(); setI(k); setPausa(true); }} />)}
        </div>
      )}
    </Link>
  );
}
