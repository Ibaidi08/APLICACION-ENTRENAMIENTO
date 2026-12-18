// Análisis orientativo de una lesión a partir de la ficha (zona, diagnóstico, fase, dolor y restricciones).
// Reglas basadas en guías y protocolos habituales de readaptación. No sustituye la valoración del fisio o el médico.
import { TESTS_ZONA, TEST } from '@/lib/tests';

const sin = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Patologías que se reconocen en el texto del diagnóstico.
const PATOLOGIAS = [
  {
    id: 'tendon_rotuliano', nombre: 'Tendinopatía rotuliana', zona: 'Rodilla', claves: ['tendinopatia rotul', 'tendinitis rotul', 'tendinosis rotul', 'tendon rotul', 'rodilla del saltador', 'patelar'],
    metodo: 'Progresión de carga del tendón (Malliaras/Rio): isometrías analgésicas → fuerza pesada y lenta (HSR) → almacenamiento de energía (saltos) → vuelta al deporte.',
    fases: {
      'Aguda': ['Isometrías de extensión de rodilla o sentadilla en pared: 5 × 45 s al 70 %, 2 min de descanso, 1–2 veces al día', 'Mantener el resto del cuerpo entrenando (tren superior, cadera, cardio sin impacto)'],
      'Readaptación': ['HSR 3 días/semana: sentadilla, prensa y extensión de rodilla con tempo 3 s bajar · 3 s subir', 'Progresión de 4 × 15 RM a 4 × 6 RM en 8–12 semanas', 'Sentadilla en plano declinado (Spanish squat)'],
      'Vuelta al deporte': ['Saltos de baja a alta intensidad: pogos → saltos al cajón → aterrizajes → saltos reactivos', 'Mantener 1–2 días/semana de fuerza pesada', 'Volumen de saltos subiendo un 10–20 % por semana'],
    },
    evitar: ['Estiramientos agresivos del cuádriceps con dolor', 'Muchos saltos o sprints en días seguidos', 'Reposo total: el tendón necesita carga'],
    criterios: ['Dolor ≤ 3/10 en el single-leg decline squat', 'Que el dolor no empeore a la mañana siguiente', 'Fuerza de cuádriceps simétrica (≥ 90 %)'],
  },
  {
    id: 'aquiles', nombre: 'Tendinopatía aquílea', zona: 'Tobillo', claves: ['aquile', 'aquiles', 'tendon de aquiles', 'achill'],
    metodo: 'Carga progresiva del tríceps sural: isometrías → HSR de gemelo y sóleo (o excéntricos de Alfredson) → pliometría → carrera.',
    fases: {
      'Aguda': ['Isometrías de elevación de talón: 5 × 30–45 s', 'Talonera en el calzado si molesta al caminar', 'Cardio sin impacto (bici, natación)'],
      'Readaptación': ['Elevación de talón de pie (gemelo) y sentado (sóleo) con carga, 3 × 15 → 3 × 6', 'Excéntricos de Alfredson: 3 × 15, 2 veces al día, con rodilla estirada y doblada', 'Volver a correr cuando haga 25 elevaciones a una pierna sin dolor'],
      'Vuelta al deporte': ['Pogos, saltos a la comba, saltos a una pierna', 'Carrera progresiva por tiempo (ej. 1 min correr / 1 min andar)', 'Cuestas y series cortas al final'],
    },
    evitar: ['Estirar el gemelo con dolor en fase aguda', 'Cuestas, sprints y saltos al principio', 'Cambiar de golpe a zapatillas minimalistas'],
    criterios: ['25 elevaciones de talón a una pierna sin dolor', 'Dolor ≤ 3/10 al saltar', 'Sin rigidez matinal que empeore'],
  },
  {
    id: 'lca', nombre: 'Lesión o plastia de ligamento cruzado anterior (LCA)', zona: 'Rodilla', claves: ['lca', 'cruzado anterior', 'ligamento cruzado', 'plastia', 'acl'],
    metodo: 'Readaptación por criterios, no por fechas: extensión completa y sin derrame → fuerza de cuádriceps e isquios → carrera → saltos → cambios de dirección. Vuelta al deporte no antes de 9 meses tras cirugía.',
    fases: {
      'Aguda': ['Recuperar la extensión completa y activar cuádriceps (isometrías, elevación de pierna recta)', 'Control del derrame', 'Bici estática cuando la flexión pase de 110°', 'Seguir el protocolo del cirujano'],
      'Readaptación': ['Prensa, sentadilla, step-up y peso muerto rumano', 'Extensión de rodilla en cadena abierta de 90° a 45° al principio', 'Carrera recta cuando la fuerza de cuádriceps sea ≥ 70 % del lado sano', 'Equilibrio y propiocepción'],
      'Vuelta al deporte': ['Aterrizajes, saltos a una pierna y cambios de dirección progresivos', 'Programa de prevención (tipo FIFA 11+) para siempre', 'Entrenamiento del deporte sin contacto y después con contacto'],
    },
    evitar: ['Pivotar, giros con el pie fijo y cambios de dirección antes de tiempo', 'Extensión de rodilla con carga de 45° a 0° en las primeras semanas tras plastia', 'Volver al deporte por fechas en lugar de por criterios'],
    criterios: ['LSI ≥ 90 % en fuerza de cuádriceps y en hop tests', 'Sin derrame ni dolor', 'Confianza psicológica (cuestionario ACL-RSI)'],
  },
  {
    id: 'menisco', nombre: 'Lesión de menisco', zona: 'Rodilla', claves: ['menisc'],
    metodo: 'Fuerza progresiva de cuádriceps y cadera controlando la flexión profunda; carrera y giros al final.',
    fases: {
      'Aguda': ['Isometrías de cuádriceps', 'Movilidad sin dolor', 'Bici sin resistencia'],
      'Readaptación': ['Sentadilla a cajón hasta 90°', 'Step-up, puente de glúteo y peso muerto rumano', 'Equilibrio a una pierna'],
      'Vuelta al deporte': ['Sentadilla más profunda si no duele', 'Carrera y cambios de dirección progresivos', 'Saltos'],
    },
    evitar: ['Sentadillas muy profundas con carga en las primeras fases', 'Giros con el pie apoyado', 'Posición de cuclillas mantenida'],
    criterios: ['Sin bloqueos ni derrame', 'Flexión completa sin dolor', 'Fuerza simétrica ≥ 90 %'],
  },
  {
    id: 'femoropatelar', nombre: 'Dolor femoropatelar', zona: 'Rodilla', claves: ['femoropatel', 'condromalacia', 'patelofemoral', 'rotula', 'dolor anterior de rodilla'],
    metodo: 'Combinar fuerza de cadera (abductores, rotadores externos) y de cuádriceps, ajustando el ángulo y el volumen según el dolor.',
    fases: {
      'Aguda': ['Isometrías de cuádriceps en ángulos sin dolor', 'Abducción de cadera con banda y clam', 'Reducir escaleras y carrera en bajada'],
      'Readaptación': ['Prensa y sentadilla en rango sin dolor (0–60° al principio)', 'Hip thrust, abducción con banda, puente a una pierna', 'Step-down controlado'],
      'Vuelta al deporte': ['Sentadilla completa, zancadas y saltos', 'Aumentar el volumen de carrera un 10 % por semana'],
    },
    evitar: ['Cuclillas mantenidas y estar mucho tiempo sentado con las rodillas dobladas', 'Subidas de volumen bruscas de carrera'],
    criterios: ['Dolor ≤ 2/10 al bajar escaleras', 'Step-down con buen control de rodilla'],
  },
  {
    id: 'esguince_tobillo', nombre: 'Esguince de tobillo', zona: 'Tobillo', claves: ['esguince', 'ligamento lateral', 'peroneoastragalino', 'lpaa', 'torcedura'],
    metodo: 'PEACE & LOVE: proteger unos días y cargar pronto. Movilidad de flexión dorsal, fuerza de peroneos y gemelo, y mucho trabajo de equilibrio para evitar recaídas.',
    fases: {
      'Aguda': ['Carga parcial según tolere, con tobillera si hace falta', 'Movilidad activa (escribir el alfabeto con el pie)', 'Isometrías de eversión y gemelo'],
      'Readaptación': ['Eversión con banda y elevación de talón a una pierna', 'Equilibrio a una pierna: suelo → ojos cerrados → superficie inestable', 'Lunge test para recuperar la flexión dorsal'],
      'Vuelta al deporte': ['Saltos a una pierna en todas las direcciones', 'Cambios de dirección y carrera en terreno irregular', 'Seguir con equilibrio 3 veces/semana durante 3 meses'],
    },
    evitar: ['Inmovilizar más tiempo del necesario', 'Terreno irregular y saltos laterales hasta tener buen equilibrio', 'Volver sin trabajar la propiocepción (recaída frecuente)'],
    criterios: ['Y-Balance simétrico (diferencia anterior < 4 cm)', 'Lunge test simétrico', 'Saltos a una pierna sin dolor ni miedo'],
  },
  {
    id: 'fascitis', nombre: 'Fascitis plantar', zona: 'Tobillo', claves: ['fascitis', 'fascia plantar', 'fasciopatia', 'espolon'],
    metodo: 'Fuerza pesada y lenta de elevación de talón con los dedos en extensión (protocolo de Rathleff), más gestión del volumen de impacto.',
    fases: {
      'Aguda': ['Reducir el volumen de carrera y de estar de pie', 'Estirar la fascia y el gemelo por la mañana', 'Calzado con buena amortiguación'],
      'Readaptación': ['Elevación de talón a una pierna con toalla bajo los dedos: 3 s subir, 2 s arriba, 3 s bajar; 12 RM → 8 RM', 'Cada 2 días', 'Fuerza del pie (toalla, abducción del dedo gordo)'],
      'Vuelta al deporte': ['Volver a correr de forma progresiva', 'Pliometría suave'],
    },
    evitar: ['Correr con dolor > 3/10', 'Andar descalzo en superficies duras en fase aguda'],
    criterios: ['Primeros pasos de la mañana sin dolor', 'Elevación de talón sin dolor'],
  },
  {
    id: 'lumbalgia', nombre: 'Dolor lumbar inespecífico', zona: 'Zona lumbar', claves: ['lumbalgia', 'lumbago', 'dolor lumbar', 'contractura lumbar'],
    metodo: 'Mantenerse activo, ejercicio general y de fuerza progresiva. La mejor evidencia es el ejercicio que la persona tolera y le gusta; el reposo en cama empeora.',
    fases: {
      'Aguda': ['Caminar cada día', 'Movilidad suave (gato-camello, rotaciones)', 'Respiración y relajación', 'Seguir entrenando lo que no duela'],
      'Readaptación': ['"Big 3" de McGill: curl-up, plancha lateral y bird dog', 'Puente de glúteo, peso muerto con kettlebell, Pallof press', 'Volver a los patrones de bisagra con poca carga'],
      'Vuelta al deporte': ['Peso muerto, sentadilla y carries con carga progresiva', 'Gestos del deporte con rotación'],
    },
    evitar: ['El reposo prolongado', 'Cargas máximas y flexiones de columna repetidas con carga mientras haya dolor', 'Hablarle de su espalda como "rota" o "desgastada"'],
    criterios: ['Dolor ≤ 3/10 en los ejercicios básicos', 'Biering-Sørensen ≥ 2 min'],
  },
  {
    id: 'hernia', nombre: 'Hernia o protrusión discal / ciática', zona: 'Zona lumbar', claves: ['hernia', 'protrusion', 'discal', 'ciatica', 'radiculopatia', 'discopatia'],
    metodo: 'Buscar las posiciones que alivian o "centralizan" el dolor (McKenzie), mantener la actividad y progresar la carga de tronco y cadera.',
    fases: {
      'Aguda': ['Caminar en tramos cortos', 'Extensiones en prono si alivian (McKenzie)', 'Evitar estar mucho tiempo sentado'],
      'Readaptación': ['Bird dog, plancha lateral, puente', 'Bisagra de cadera con columna neutra y poca carga', 'Neurodinamia (deslizamientos del ciático) si lo indica el fisio'],
      'Vuelta al deporte': ['Peso muerto y sentadilla progresivos', 'Carrera si no hay irradiación'],
    },
    evitar: ['Flexión de columna con carga (abdominales con flexión, buenos días)', 'Ejercicios que hagan que el dolor baje por la pierna (periferialización)', 'Sentadillas y pesos muertos pesados en fase aguda'],
    criterios: ['Dolor solo lumbar (no en la pierna)', 'Sin pérdida de fuerza ni de sensibilidad'],
    alarma: ['Pérdida de fuerza en la pierna, hormigueo en la zona genital o problemas para orinar: derivar a urgencias'],
  },
  {
    id: 'manguito', nombre: 'Tendinopatía del manguito rotador / dolor subacromial', zona: 'Hombro', claves: ['manguito', 'supraespinoso', 'subacromial', 'pinzamiento', 'impingement', 'tendinopatia de hombro', 'bursitis'],
    metodo: 'Fuerza progresiva del manguito y de los estabilizadores de la escápula, subiendo poco a poco el ángulo de elevación según el dolor.',
    fases: {
      'Aguda': ['Isometrías de rotación externa y abducción 5 × 30–45 s', 'Movilidad activa asistida sin dolor', 'Entrenar piernas y core con normalidad'],
      'Readaptación': ['Rotación externa con banda o polea, lateral raise hasta 90°, remo', 'Press en plano escapular con mancuerna', 'Serrato (wall slides, push-up plus)'],
      'Vuelta al deporte': ['Press por encima de la cabeza progresivo', 'Lanzamientos con balón medicinal', 'Excéntricos de rotación externa'],
    },
    evitar: ['Press tras nuca y jalón tras nuca', 'Elevaciones por encima de la cabeza con dolor > 3/10', 'Fondos profundos en paralelas'],
    criterios: ['Rotación externa con fuerza simétrica', 'Elevación completa sin dolor'],
  },
  {
    id: 'inestabilidad_hombro', nombre: 'Luxación o inestabilidad de hombro', zona: 'Hombro', claves: ['luxacion', 'subluxacion', 'inestabilidad', 'bankart', 'labrum', 'slap'],
    metodo: 'Recuperar el control dinámico: manguito y escápula fuertes, y exposición progresiva a la posición de riesgo (brazo arriba y atrás).',
    fases: {
      'Aguda': ['Proteger la posición de abducción + rotación externa', 'Isometrías de manguito', 'Seguir el protocolo del cirujano si se operó'],
      'Readaptación': ['Rotaciones con banda, remo, press en plano escapular', 'Ejercicios en cadena cerrada (planchas, push-up plus)', 'Propiocepción con perturbaciones'],
      'Vuelta al deporte': ['Trabajo en la posición de riesgo con carga creciente', 'Lanzamientos y recepciones', 'Contacto progresivo'],
    },
    evitar: ['Brazo en abducción y rotación externa máxima (press tras nuca, aperturas profundas) al principio', 'Fondos y dominadas con agarre muy abierto en fases tempranas'],
    criterios: ['CKCUEST normal', 'Sin aprensión en la posición de riesgo'],
  },
  {
    id: 'isquio', nombre: 'Rotura fibrilar de isquiotibiales', zona: 'Isquiotibiales', claves: ['isquio', 'biceps femoral', 'semitendinoso', 'semimembranoso'], clavesZona: ['rotura fibrilar', 'desgarro', 'elongacion', 'rotura'],
    metodo: 'Protocolo de Askling (L-protocol: Extender, Diver, Glider) y fuerza excéntrica en elongación, con vuelta progresiva al sprint.',
    fases: {
      'Aguda': ['Isometrías en puente a varios ángulos sin dolor', 'Caminar', 'Movilidad suave sin estirar con dolor'],
      'Readaptación': ['L-protocol de Askling (Extender, Diver, Glider) cada día', 'Peso muerto rumano, puente de isquios a una pierna', 'Carrera progresiva: 60 % → 70 % → 80 % de la velocidad máxima'],
      'Vuelta al deporte': ['Curl nórdico 2 veces/semana', 'Sprints al 90–100 %', 'Mantener nórdico y sprint como prevención'],
    },
    evitar: ['Estiramientos pasivos con dolor en las primeras fases', 'Sprints máximos antes de que el H-test sea negativo', 'Masaje profundo los primeros días'],
    criterios: ['Askling H-test sin inseguridad', 'Fuerza de isquios ≥ 90 % del otro lado', 'Sprint al 100 % sin molestias'],
  },
  {
    id: 'aductores', nombre: 'Pubalgia / lesión de aductores', zona: 'Cadera', claves: ['pubalgia', 'pubis', 'aductor', 'ingle', 'inguinal'],
    metodo: 'Fuerza de aductores (protocolo de Hölmich y Copenhagen) más core, con progresión de carrera y golpeos.',
    fases: {
      'Aguda': ['Isometría de aductores con balón entre las rodillas 5 × 30 s', 'Bici suave', 'Core sin dolor'],
      'Readaptación': ['Copenhagen plank corto → largo', 'Aductores en polea o máquina', 'Sentadilla sumo, zancada lateral'],
      'Vuelta al deporte': ['Cambios de dirección', 'Golpeos de balón progresivos', 'Copenhagen 2 veces/semana como prevención'],
    },
    evitar: ['Golpeos largos y sprints con cambios de dirección al principio', 'Estiramientos de aductores con dolor'],
    criterios: ['Squeeze test sin dolor y fuerza simétrica', 'Cambios de dirección sin dolor'],
  },
  {
    id: 'epicondilitis', nombre: 'Epicondilalgia (codo de tenista o de golfista)', zona: 'Codo o muñeca', claves: ['epicondil', 'epitroclea', 'codo de tenista', 'codo de golfista'],
    metodo: 'Isometrías de muñeca para el dolor y después fuerza excéntrica y pesada lenta de extensores (o flexores), con barra flexible (Tyler twist).',
    fases: {
      'Aguda': ['Isometría de extensión de muñeca 5 × 45 s', 'Reducir el agarre fuerte y mantenido'],
      'Readaptación': ['Extensión de muñeca excéntrica con mancuerna 3 × 15', 'Tyler twist con barra flexible', 'Pronación y supinación con martillo'],
      'Vuelta al deporte': ['Agarres pesados (peso muerto, dominadas) poco a poco', 'Gestos del deporte'],
    },
    evitar: ['Agarres muy fuertes y mantenidos', 'Curl con agarre prono pesado'],
    criterios: ['Agarre sin dolor y fuerza simétrica (dinamometría)'],
  },
  {
    id: 'cervicalgia', nombre: 'Dolor cervical', zona: 'Cuello', claves: ['cervical', 'cervicalgia', 'latigazo', 'whiplash', 'tortico'],
    metodo: 'Movilidad y fuerza progresiva de la musculatura profunda del cuello y de la zona escapular.',
    fases: {
      'Aguda': ['Movilidad suave en todas las direcciones', 'Chin tuck (retracción cervical)', 'Respiración y relajación del trapecio'],
      'Readaptación': ['Isometrías cervicales en 4 direcciones', 'Remo, face pull y rotación externa', 'Flexores profundos (cabeza apoyada, asentir)'],
      'Vuelta al deporte': ['Isometrías con más carga y tiempo', 'Encogimientos controlados'],
    },
    evitar: ['Puente de luchador y cargas sobre la cabeza', 'Encogimientos pesados con dolor'],
    criterios: ['Movilidad completa sin dolor'],
  },
  {
    id: 'fractura', nombre: 'Fractura o fractura por estrés', zona: null, claves: ['fractura', 'estres oseo', 'fisura'],
    metodo: 'Respetar los tiempos de consolidación que indique el médico. Mientras, mantener la condición física sin cargar la zona y volver al impacto de forma muy gradual.',
    fases: {
      'Aguda': ['No cargar la zona: entrenar el resto del cuerpo', 'Cardio sin impacto si no implica la zona'],
      'Readaptación': ['Carga progresiva según el alta médica', 'Fuerza de la musculatura de alrededor'],
      'Vuelta al deporte': ['Volver al impacto con progresión lenta (ej. andar → trotar a intervalos)', 'Revisar el volumen de entrenamiento, la alimentación y la menstruación (RED-S) si fue de estrés'],
    },
    evitar: ['Impacto y carga sobre el hueso hasta el alta médica'],
    criterios: ['Alta médica', 'Sin dolor al saltar a una pierna (hop test)'],
  },
];

const GENERAL_ZONA = {
  'Rodilla': { evitar: ['Saltos y cambios de dirección hasta tener fuerza y control'], puede: ['Tren superior, core y cardio sin impacto (bici, natación)'] },
  'Tobillo': { evitar: ['Impacto y terreno irregular al principio'], puede: ['Tren superior, core, bici y piscina'] },
  'Hombro': { evitar: ['Press por encima de la cabeza y tras nuca con dolor'], puede: ['Tren inferior completo, core y cardio'] },
  'Zona lumbar': { evitar: ['Reposo prolongado', 'Flexión de columna con carga en fase aguda'], puede: ['Caminar, bici, y fuerza de piernas sin carga axial (prensa, máquinas)'] },
  'Cadera': { evitar: ['Rangos extremos de cadera con dolor'], puede: ['Tren superior, core y cardio que no moleste'] },
  'Cuello': { evitar: ['Cargas sobre la cabeza y encogimientos pesados'], puede: ['Tren inferior, core y cardio'] },
  'Codo o muñeca': { evitar: ['Agarres pesados y mantenidos'], puede: ['Tren inferior con máquinas o cinturón, core y cardio'] },
  'Isquiotibiales': { evitar: ['Sprints y estiramientos con dolor'], puede: ['Tren superior, core y bici suave'] },
  'Otra': { evitar: [], puede: ['Todo lo que no implique la zona lesionada'] },
};

const FASE_PARAM = {
  'Aguda': 'Isometrías 4–5 × 30–45 s y movilidad sin dolor; 1–2 veces al día. Mantener el resto del cuerpo entrenando.',
  'Readaptación': 'Fuerza 3–4 × 8–15 con RIR 3–4, tempo lento, 2–3 días/semana. Subir la carga un 5–10 % por semana si el dolor se mantiene ≤ 3/10 y no empeora en 24 h.',
  'Vuelta al deporte': 'Potencia, pliometría y gestos del deporte. Comparar con el lado sano (LSI ≥ 90 %) antes de competir.',
};

export function semaforo(dolor) {
  const d = Number(dolor) || 0;
  if (d <= 2) return { nivel: 'verde', color: '#22C55E', titulo: 'Dolor bajo (0–2)', entrenador: 'Puede entrenar con normalidad adaptando la zona. Progresar carga si sigue igual a las 24 h.', usuario: 'Puedes entrenar con normalidad, adaptando los ejercicios de la zona.' };
  if (d <= 5) return { nivel: 'ambar', color: '#F59E0B', titulo: 'Dolor moderado (3–5)', entrenador: 'Trabajar dentro de un dolor ≤ 3/10 durante el ejercicio. Si empeora a la mañana siguiente, bajar volumen o intensidad un 20–30 %.', usuario: 'Entrena, pero sin pasar de 3/10 de dolor durante los ejercicios. Si al día siguiente estás peor, avísanos y bajamos la carga.' };
  return { nivel: 'rojo', color: '#EF4444', titulo: 'Dolor alto (6–10)', entrenador: 'No cargar la zona. Solo movilidad sin dolor y entrenar el resto del cuerpo. Recomendar revisión con fisio o médico.', usuario: 'Hoy no cargues la zona: solo movilidad suave y entrena el resto del cuerpo. Si el dolor sigue alto, consulta con tu fisio o médico.' };
}

const coincide = (t, c) => (c.length <= 4 ? new RegExp(`\\b${c}\\b`).test(t) : t.includes(c));
export function detectarPatologia(lesion) {
  const t = sin(lesion?.diagnostico);
  if (!t) return null;
  const encaja = PATOLOGIAS.filter((p) => p.claves.some((c) => coincide(t, c)) || (p.zona === lesion?.zona && (p.clavesZona || []).some((c) => coincide(t, c))));
  return encaja.find((p) => !p.zona || p.zona === lesion?.zona) || encaja[0] || null;
}

export function analizarLesion(lesion) {
  const fase = lesion?.fase || 'Readaptación';
  const zona = lesion?.zona || 'Otra';
  const pat = detectarPatologia(lesion);
  const sem = semaforo(lesion?.dolor);
  const general = GENERAL_ZONA[zona] || GENERAL_ZONA.Otra;
  const t = sin(lesion?.diagnostico);
  const cirugia = /(cirug|operad|intervenid|plastia|sutura|artroscop|post ?op)/.test(t);
  const rotura = /(rotura completa|rotura total|grado (3|iii))/.test(t);

  const alarma = [
    ...(pat?.alarma || []),
    ...(cirugia ? ['Hay cirugía: sigue el protocolo y los plazos del cirujano o del fisio por encima de estas pautas.'] : []),
    ...(rotura ? ['Rotura completa o de grado alto: confirma con el médico antes de cargar.'] : []),
    'Dolor nocturno que no cede, inflamación que aumenta, fiebre, pérdida de fuerza o de sensibilidad: derivar al médico.',
  ];
  const evitar = [...(pat?.evitar || general.evitar), ...(lesion?.restricciones || []).map((r) => `${r} (lo indica el informe)`)];
  const ejercicios = pat?.fases?.[fase] || [];
  const tests = (TESTS_ZONA[zona] || []).map((id) => TEST[id]).filter(Boolean);

  return {
    patologia: pat?.nombre || null,
    semaforo: sem,
    entrenador: {
      resumen: `${pat ? pat.nombre : `Lesión de ${zona.toLowerCase()}`} en fase ${fase.toLowerCase()} con dolor ${Number(lesion?.dolor) || 0}/10. ${sem.entrenador}`,
      metodo: pat?.metodo || 'Readaptación por fases con control del dolor: movilidad e isometrías → fuerza progresiva → potencia y gestos del deporte. Progresa por criterios, no por fechas.',
      parametros: FASE_PARAM[fase],
      ejercicios,
      puede: general.puede,
      evitar,
      criterios: pat?.criterios || ['Dolor ≤ 3/10 durante y 24 h después', 'Fuerza y movilidad simétricas (≥ 90 % del lado sano)'],
      tests,
      alarma,
    },
    usuario: {
      mensaje: usuarioMensaje(pat, zona, fase),
      dolor: sem.usuario,
      puede: [...general.puede, 'Los ejercicios que te pauta tu entrenador para esta fase'],
      evitar: evitar.slice(0, 4),
      regla: 'Regla del dolor: durante el ejercicio puede molestar hasta 3 de 10. Si al día siguiente estás peor que antes de entrenar, era demasiado.',
    },
  };
}

function usuarioMensaje(pat, zona, fase) {
  const que = pat ? pat.nombre.toLowerCase() : `tu lesión de ${zona.toLowerCase()}`;
  if (fase === 'Aguda') return `Estás al principio de la recuperación de ${que}. Ahora toca calmar el dolor con movimiento suave y ejercicios sin dolor, y seguir entrenando el resto del cuerpo. El reposo total no ayuda: moverse con cabeza, sí.`;
  if (fase === 'Readaptación') return `Estás en la fase de ganar fuerza para ${que}. Iremos subiendo la carga poco a poco, siempre que el dolor no pase de 3/10 y no empeore al día siguiente.`;
  return `Ya estás volviendo a tu deporte tras ${que}. Ahora toca recuperar velocidad, saltos y cambios de dirección, y comparar con el lado sano antes de volver a competir.`;
}
