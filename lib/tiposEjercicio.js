import { videoDe } from '@/lib/videos';
// Tipos de ejercicio de la biblioteca, en el orden en que se muestran.
export const TIPOS = [
  { id: 'movilidad', nombre: 'Movilidad', color: '#FBBF24' },
  { id: 'core', nombre: 'Core', color: '#F472B6' },
  { id: 'calistenia', nombre: 'Calistenia', color: '#2DD4BF' },
  { id: 'funcional', nombre: 'Funcional', color: '#FB923C' },
  { id: 'pliometria', nombre: 'Pliometría', color: '#F87171' },
  { id: 'gomas', nombre: 'Con gomas', color: '#A78BFA' },
  { id: 'kettlebell', nombre: 'Kettlebell', color: '#34D399' },
  { id: 'mancuernas', nombre: 'Mancuernas', color: '#60A5FA' },
  { id: 'barra', nombre: 'Barra', color: '#94A3B8' },
  { id: 'maquinas', nombre: 'Máquinas', color: '#22D3EE' },
  { id: 'polea', nombre: 'Polea', color: '#818CF8' },
  { id: 'cardio', nombre: 'Cardio', color: '#3B82F6' },
  { id: 'otros', nombre: 'Otros', color: '#9CA3AF' },
];
export const TIPO = Object.fromEntries(TIPOS.map((t) => [t.id, t]));

// Enlace al vídeo: el propio si lo hay, si no una búsqueda de la técnica en YouTube.
export const enlaceVideo = (e) => videoDe(e) || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${e.nombre} técnica ejercicio`)}`;
// Si el vídeo propio es de YouTube, su dirección para incrustarlo.
export const youtubeEmbed = (url) => {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
};

// Grupos musculares para filtrar (según el músculo principal del ejercicio).
export const GRUPOS = [
  { id: 'pecho', nombre: 'Pecho', musculos: ['Pecho', 'Empuje'] },
  { id: 'espalda', nombre: 'Espalda', musculos: ['Dorsales', 'Espalda media', 'Trapecios', 'Tirón'] },
  { id: 'lumbar', nombre: 'Lumbar', musculos: ['Lumbar', 'Cadena posterior'] },
  { id: 'hombros', nombre: 'Hombros', musculos: ['Hombros'] },
  { id: 'biceps', nombre: 'Bíceps', musculos: ['Bíceps'] },
  { id: 'triceps', nombre: 'Tríceps', musculos: ['Tríceps'] },
  { id: 'antebrazos', nombre: 'Antebrazos', musculos: ['Antebrazos'] },
  { id: 'core', nombre: 'Abdomen y core', musculos: ['Abdomen', 'Core'] },
  { id: 'gluteos', nombre: 'Glúteos', musculos: ['Glúteos', 'Glúteo'] },
  { id: 'cuadriceps', nombre: 'Cuádriceps', musculos: ['Cuádriceps', 'Pierna'] },
  { id: 'isquios', nombre: 'Isquios', musculos: ['Isquios'] },
  { id: 'aductores', nombre: 'Aductores y abductores', musculos: ['Aductores', 'Abductores'] },
  { id: 'gemelos', nombre: 'Gemelos', musculos: ['Gemelos', 'Gemelo'] },
];
export const enGrupo = (e, g) => {
  if (g === 'todos') return true;
  const grupo = GRUPOS.find((x) => x.id === g);
  return !!grupo && grupo.musculos.includes(e.grupo || (e.musculos || [])[0]);
};
