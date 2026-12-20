// Dibujos de los ejercicios (posición inicial y final), en public/ejercicios-ia/<archivo>-0.webp y -1.webp.
// Para añadir uno: python3 scripts/ilustracion.py imagen.png <archivo> y apuntarlo aquí con el nombre exacto del ejercicio.
const ILUSTRACIONES = {
  'Remo con barra': 'remo-con-barra',
  'Sentadilla trasera': 'sentadilla-trasera',
  'Press banca': 'press-banca',
  'Peso muerto': 'peso-muerto',
  'Dominadas': 'dominadas',
  'Zancadas con mancuernas': 'zancadas-con-mancuernas',
  'Press militar': 'press-militar',
  'Hip thrust': 'hip-thrust',
  'Curl de bíceps con mancuernas': 'curl-biceps-mancuernas',
  'Elevaciones laterales': 'elevaciones-laterales',
  'Jalón al pecho': 'jalon-al-pecho',
  'Peso muerto rumano': 'peso-muerto-rumano',
  'Remo con mancuerna': 'remo-con-mancuerna',
  'Extensión de cuádriceps': 'extension-cuadriceps',
  'Prensa de piernas': 'prensa-piernas',
  'Fondos en paralelas': 'fondos-paralelas',
  'Curl femoral tumbado': 'curl-femoral-tumbado',
  'Remo sentado en polea': 'remo-sentado-polea',
  'Flexiones': 'flexiones',
  'Plancha frontal': 'plancha-frontal',
  'Sentadilla goblet': 'sentadilla-goblet',
  'Face pull': 'face-pull',
  'Press banca con mancuernas': 'press-banca-mancuernas',
  'Zancada búlgara': 'zancada-bulgara',
  'Swing con kettlebell': 'swing-kettlebell',
  'Elevación de gemelo de pie en máquina': 'gemelo-pie-maquina',
  'Press de hombro con mancuernas': 'press-hombro-mancuernas',
  'Crunch abdominal': 'crunch-abdominal',
  'Extensión de tríceps con cuerda': 'triceps-cuerda',
  'Aperturas con mancuernas': 'aperturas-mancuernas',
  'Press inclinado con mancuernas': 'press-inclinado-mancuernas',
};

export const ilustracionDe = (nombre) => {
  const a = ILUSTRACIONES[nombre];
  return a ? [`/ejercicios-ia/${a}-0.webp`, `/ejercicios-ia/${a}-1.webp`] : null;
};
