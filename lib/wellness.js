// Cuestionario de wellness.
// La puntuación /25 son los 5 ítems de McLean et al. (2010) y no cambia.
// Las preguntas extra se guardan aparte (wellness.extra) y no suman: sirven como avisos.

export const PREG = [
  ['fatiga', 'Fatiga', 'Muy cansado', 'Muy fresco'],
  ['sueno', 'Calidad del sueño', 'Insomnio', 'Muy reparador'],
  ['dolor', 'Dolor muscular', 'Mucho dolor', 'Sin dolor'],
  ['estres', 'Estrés', 'Muy estresado', 'Muy relajado'],
  ['animo', 'Estado de ánimo', 'Muy bajo', 'Muy bueno'],
];

export const HORAS = [['≤5', 5], ['6', 6], ['7', 7], ['8', 8], ['≥9', 9]];
export const ESCALAS_EXTRA = [
  ['motivacion', 'Ganas de entrenar hoy', 'Ninguna', 'Muchas'],
  ['alimentacion', 'Alimentación e hidratación de ayer', 'Muy mala', 'Muy buena'],
];
export const ZONAS = ['Cuello', 'Hombro', 'Codo', 'Muñeca/mano', 'Espalda', 'Cadera', 'Muslo', 'Rodilla', 'Gemelo', 'Tobillo/pie', 'Otra'];
export const REGLA = [['si', 'Sí'], ['no', 'No'], ['nd', 'Prefiero no decirlo']];

export const total = (w) => (w ? (w.fatiga || 0) + (w.sueno || 0) + (w.dolor || 0) + (w.estres || 0) + (w.animo || 0) : 0);

// Avisos que salen de las preguntas extra (para la persona y su entrenador).
export function avisos(extra) {
  const e = extra || {};
  const a = [];
  if (e.enfermo) a.push('Se encuentra mal (resfriado, fiebre o estómago)');
  if (e.dolor_zona) a.push(`Dolor localizado${e.zonas?.length ? `: ${e.zonas.join(', ').toLowerCase()}` : ''}`);
  if (e.horas != null && e.horas <= 5) a.push('Ha dormido 5 horas o menos');
  if (e.motivacion != null && e.motivacion <= 2) a.push('Pocas ganas de entrenar');
  if (e.alimentacion != null && e.alimentacion <= 2) a.push('Comió o bebió mal ayer');
  return a;
}
