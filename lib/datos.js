export const OBJETIVOS = [
  'Fuerza', 'Hipertrofia', 'Mejorar tiempos en carrera o cardio', 'Pérdida de grasa',
  'Salud y movilidad', 'Readaptación de lesión', 'Rendimiento en mi deporte',
];

export const imc = (peso, alturaCm) => (peso && alturaCm ? (peso / (alturaCm / 100) ** 2).toFixed(1) : null);

export const ZONAS = ['Rodilla', 'Zona lumbar', 'Hombro', 'Tobillo', 'Cadera', 'Cuello', 'Codo o muñeca', 'Isquiotibiales', 'Otra'];
export const FASES = ['Aguda', 'Readaptación', 'Vuelta al deporte'];

// Pautas generales por fase (orientativas; no sustituyen al fisio o al médico).
export const PAUTA_FASE = {
  'Aguda': 'Prioriza controlar el dolor: movilidad suave sin dolor y ejercicios isométricos. Si el dolor pasa de 3/10 durante o 24 h después, baja la carga.',
  'Readaptación': 'Fuerza progresiva: sube la carga poco a poco si el dolor se mantiene en 3/10 o menos y no empeora al día siguiente.',
  'Vuelta al deporte': 'Añade velocidad, saltos o cambios de dirección de forma gradual y compara con el lado sano antes de volver a competir.',
};

// Ejercicios recomendados por zona y fase (lista de partida para que el entrenador revise).
export const RECOMENDACIONES = {
  'Rodilla': {
    'Aguda': ['Isometría de cuádriceps (extensión de rodilla 5 × 45 s)', 'Sentadilla isométrica en pared', 'Movilidad de rodilla sin carga', 'Bici estática suave'],
    'Readaptación': ['Extensión de rodilla lenta', 'Sentadilla a cajón', 'Step-up bajo', 'Puente de glúteo a una pierna', 'Peso muerto rumano'],
    'Vuelta al deporte': ['Sentadilla búlgara', 'Saltos bajos con aterrizaje controlado', 'Carrera progresiva', 'Cambios de dirección suaves'],
  },
  'Zona lumbar': {
    'Aguda': ['Caminar 10–20 min', 'Respiración diafragmática', 'Movilidad gato-camello', 'Plancha lateral corta'],
    'Readaptación': ['Bird dog', 'Puente de glúteo', 'Pallof press', 'Peso muerto con kettlebell ligero', 'Plancha lateral'],
    'Vuelta al deporte': ['Peso muerto rumano', 'Sentadilla goblet', 'Farmer walk', 'Rotaciones con cable'],
  },
  'Hombro': {
    'Aguda': ['Isometrías de rotación externa e interna', 'Movilidad pendular', 'Retracción escapular'],
    'Readaptación': ['Rotación externa con banda', 'Remo con mancuerna', 'Elevación en Y en banco inclinado', 'Push-up en pared'],
    'Vuelta al deporte': ['Press con mancuerna a una mano', 'Flexiones', 'Lanzamientos de balón medicinal', 'Dominadas asistidas'],
  },
  'Tobillo': {
    'Aguda': ['Movilidad de tobillo sin carga (alfabeto)', 'Isometría de gemelo', 'Equilibrio a dos pies'],
    'Readaptación': ['Elevación de gemelo a una pierna', 'Equilibrio a una pierna', 'Flexión dorsal en carga (lunge test)', 'Bandas de eversión'],
    'Vuelta al deporte': ['Saltos a una pierna', 'Y-Balance', 'Carrera con cambios de ritmo', 'Saltos laterales'],
  },
  'Cadera': {
    'Aguda': ['Movilidad de cadera sin dolor', 'Isometría de abductores', 'Puente de glúteo'],
    'Readaptación': ['Abducción con banda', 'Hip thrust', 'Copenhagen plank corta', 'Sentadilla goblet'],
    'Vuelta al deporte': ['Zancadas', 'Copenhagen plank completa', 'Carrera y cambios de dirección'],
  },
  'Cuello': {
    'Aguda': ['Movilidad cervical suave', 'Retracción cervical (chin tuck)', 'Respiración y relajación de trapecio'],
    'Readaptación': ['Isometrías cervicales en 4 direcciones', 'Remo con banda', 'Face pull ligero'],
    'Vuelta al deporte': ['Face pull', 'Encogimientos controlados', 'Isometrías cervicales con más tiempo'],
  },
  'Codo o muñeca': {
    'Aguda': ['Isometría de muñeca', 'Movilidad de muñeca y antebrazo', 'Agarre suave con pelota'],
    'Readaptación': ['Excéntricos de muñeca con mancuerna ligera', 'Pronación y supinación con martillo', 'Curl ligero'],
    'Vuelta al deporte': ['Farmer walk', 'Dominadas', 'Press progresivo'],
  },
  'Isquiotibiales': {
    'Aguda': ['Isometría de isquios en puente', 'Caminar', 'Movilidad suave sin estiramiento forzado'],
    'Readaptación': ['Puente de isquios a una pierna', 'Peso muerto rumano', 'Curl femoral deslizante'],
    'Vuelta al deporte': ['Curl femoral nórdico', 'Sprints progresivos (60 % → 90 %)', 'Skipping y técnica de carrera'],
  },
};
