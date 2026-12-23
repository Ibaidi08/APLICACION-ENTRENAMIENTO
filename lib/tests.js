// Catálogo de tests de valoración.
// campos: lo que se apunta. calc: valores derivados (con los datos y el perfil). mejor: 'mas' | 'menos'.
import { edadDe } from '@/lib/zonas';

export const CATEGORIAS = [
  { id: 'esfuerzo', nombre: 'Prueba de esfuerzo', color: '#F87171' },
  { id: 'aerobico', nombre: 'Resistencia aeróbica (campo)', color: '#60A5FA' },
  { id: 'fuerza', nombre: 'Fuerza máxima', color: '#2DD4BF' },
  { id: 'potencia', nombre: 'Potencia y saltos', color: '#A78BFA' },
  { id: 'velocidad', nombre: 'Velocidad y agilidad', color: '#FB923C' },
  { id: 'resistencia', nombre: 'Resistencia muscular y core', color: '#34D399' },
  { id: 'movilidad', nombre: 'Movilidad', color: '#FBBF24' },
  { id: 'equilibrio', nombre: 'Equilibrio y control', color: '#22D3EE' },
  { id: 'composicion', nombre: 'Composición corporal', color: '#9CA3AF' },
  { id: 'readaptacion', nombre: 'Readaptación (comparar lados)', color: '#F472B6' },
];
export const CAT = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c]));

const C = (k, label, unidad = '') => ({ k, label, unidad });
const LADOS = (unidad) => [C('izq', 'Izquierda', unidad), C('der', 'Derecha', unidad)];
const r1 = (x) => Math.round(x * 10) / 10;
// Índice de simetría: lado peor / lado mejor
const lsi = (d) => (d.izq && d.der ? [{ label: 'Simetría (LSI)', valor: `${Math.round((Math.min(d.izq, d.der) / Math.max(d.izq, d.der)) * 100)} %`, nota: 'Objetivo ≥ 90 % para volver al deporte' }] : []);

export const TESTS = [
  // Prueba de esfuerzo
  { id: 'ergoespirometria', cat: 'esfuerzo', nombre: 'Prueba de esfuerzo con gases (ergoespirometría)', mide: 'VO₂máx, umbrales ventilatorios y FC máxima reales',
    protocolo: 'En laboratorio, en cinta o cicloergómetro con protocolo incremental (rampa o escalones de 1 min) hasta el agotamiento. Copia los datos del informe.',
    campos: [C('vo2max', 'VO₂máx', 'ml/kg/min'), C('fcmax', 'FC máxima', 'ppm'), C('fc_vt1', 'FC en VT1 (umbral aeróbico)', 'ppm'), C('fc_vt2', 'FC en VT2 (umbral anaeróbico)', 'ppm'),
      C('v_vt1', 'Velocidad o potencia en VT1', 'km/h o W'), C('v_vt2', 'Velocidad o potencia en VT2', 'km/h o W'), C('vam', 'Velocidad o potencia máxima (VAM/PAM)', 'km/h o W'), C('fcreposo', 'FC en reposo', 'ppm')],
    principal: 'vo2max', unidad: 'ml/kg/min', mejor: 'mas', zonas: true },
  { id: 'esfuerzo_sin_gases', cat: 'esfuerzo', nombre: 'Prueba de esfuerzo incremental sin gases', mide: 'FC máxima, velocidad/potencia máxima y VO₂máx estimado',
    protocolo: 'Cinta: empieza a 8 km/h y sube 1 km/h cada minuto hasta no poder más. Bici: empieza a 100 W y sube 25 W cada minuto. Apunta la última etapa completada y la FC más alta.',
    campos: [C('vam', 'Velocidad máxima (cinta)', 'km/h'), C('pam', 'Potencia máxima (bici)', 'W'), C('fcmax', 'FC máxima', 'ppm'), C('peso', 'Peso', 'kg')],
    calc: (d) => [
      d.vam && { label: 'VO₂máx estimado (cinta)', valor: `${r1(d.vam * 3.5)} ml/kg/min`, nota: 'VAM × 3,5 (Léger)' },
      d.pam && d.peso && { label: 'VO₂máx estimado (bici)', valor: `${r1((10.8 * d.pam) / d.peso + 7)} ml/kg/min`, nota: 'ACSM' },
    ].filter(Boolean),
    principal: 'fcmax', unidad: 'ppm', mejor: 'mas', zonas: true },
  { id: 'fcmax_campo', cat: 'esfuerzo', nombre: 'FC máxima de campo', mide: 'Tu FC máxima real para calcular bien las zonas',
    protocolo: 'Tras 15 min de calentamiento: 3 min fuerte, 2 min suave, y 3 min en cuesta a tope acelerando el último minuto. Anota el pico del pulsómetro (mejor de banda de pecho).',
    campos: [C('fcmax', 'FC máxima', 'ppm')], principal: 'fcmax', unidad: 'ppm', mejor: 'mas', zonas: true },
  { id: 'fc_reposo', cat: 'esfuerzo', nombre: 'FC en reposo', mide: 'Estado de forma y recuperación',
    protocolo: 'Por la mañana, al despertar y tumbado, mide 1 minuto. Haz la media de 3 días.',
    campos: [C('fcreposo', 'FC en reposo', 'ppm')], principal: 'fcreposo', unidad: 'ppm', mejor: 'menos', zonas: true },

  // Aeróbicos de campo
  { id: 'cooper', cat: 'aerobico', nombre: 'Test de Cooper (12 min)', mide: 'Resistencia aeróbica y VO₂máx estimado',
    protocolo: 'Corre la máxima distancia posible en 12 minutos en una pista o terreno llano.',
    campos: [C('m', 'Distancia', 'm')], calc: (d) => (d.m ? [{ label: 'VO₂máx estimado', valor: `${r1((d.m - 504.9) / 44.73)} ml/kg/min` }] : []),
    principal: 'm', unidad: 'm', mejor: 'mas' },
  { id: 'course_navette', cat: 'aerobico', nombre: 'Course Navette (20 m)', mide: 'VO₂máx estimado con carreras de ida y vuelta',
    protocolo: 'Ida y vuelta entre dos líneas a 20 m siguiendo los pitidos. Empieza a 8,5 km/h y sube 0,5 km/h por palier (cada minuto). Anota el último palier completo.',
    campos: [C('palier', 'Palier', ''), C('vel', 'Velocidad del último palier', 'km/h')],
    calc: (d, p) => { const v = d.vel || (d.palier ? 8 + 0.5 * d.palier : null); const e = edadDe(p?.fecha_nacimiento);
      return v ? [{ label: 'VO₂máx estimado', valor: `${r1(e && e < 18 ? 31.025 + 3.238 * v - 3.248 * e + 0.1536 * v * e : 6 * v - 27.4)} ml/kg/min`, nota: 'Léger 1988' }] : []; },
    principal: 'palier', unidad: 'palier', mejor: 'mas' },
  { id: 'test_2400', cat: 'aerobico', nombre: 'Test de 2.400 m', mide: 'Resistencia aeróbica (tiempo)',
    protocolo: 'Corre 2.400 m (6 vueltas a pista) lo más rápido posible. Anota el tiempo en minutos (ej. 10,5 = 10:30).',
    campos: [C('min', 'Tiempo', 'min')], calc: (d) => (d.min ? [{ label: 'VO₂máx estimado', valor: `${r1(483 / d.min + 3.5)} ml/kg/min` }] : []),
    principal: 'min', unidad: 'min', mejor: 'menos' },
  { id: 'rockport', cat: 'aerobico', nombre: 'Test de Rockport (1 milla caminando)', mide: 'VO₂máx estimado para personas poco entrenadas o mayores',
    protocolo: 'Camina 1.609 m lo más rápido posible. Al acabar, apunta el tiempo y la FC.',
    campos: [C('min', 'Tiempo', 'min'), C('fc', 'FC al acabar', 'ppm'), C('peso', 'Peso', 'kg'), C('hombre', 'Hombre (1) o mujer (0)', '')],
    calc: (d, p) => { const e = edadDe(p?.fecha_nacimiento); if (!d.min || !d.fc || !d.peso || !e) return [];
      return [{ label: 'VO₂máx estimado', valor: `${r1(132.853 - 0.0769 * d.peso * 2.2046 - 0.3877 * e + 6.315 * (d.hombre ?? 1) - 3.2649 * d.min - 0.1565 * d.fc)} ml/kg/min` }]; },
    principal: 'min', unidad: 'min', mejor: 'menos' },
  { id: 'test_6min', cat: 'aerobico', nombre: 'Test de marcha de 6 minutos', mide: 'Capacidad funcional (salud, mayores, readaptación)',
    protocolo: 'Camina lo más rápido posible durante 6 minutos en un pasillo de 30 m. Puede parar si lo necesita.',
    campos: [C('m', 'Distancia', 'm')], principal: 'm', unidad: 'm', mejor: 'mas' },
  { id: 'yoyo_ir1', cat: 'aerobico', nombre: 'Yo-Yo intermitente (IR1)', mide: 'Resistencia intermitente para deportes de equipo',
    protocolo: '2 × 20 m a ritmo creciente con 10 s de recuperación activa. Se acaba con dos fallos. Anota la distancia total.',
    campos: [C('m', 'Distancia', 'm')], calc: (d) => (d.m ? [{ label: 'VO₂máx estimado', valor: `${r1(d.m * 0.0084 + 36.4)} ml/kg/min`, nota: 'Bangsbo 2008' }] : []),
    principal: 'm', unidad: 'm', mejor: 'mas' },
  { id: 'ift_3015', cat: 'aerobico', nombre: '30-15 IFT', mide: 'Velocidad aeróbica intermitente (para programar intervalos)',
    protocolo: '30 s de carrera ida y vuelta en 40 m y 15 s de recuperación. Empieza a 8 km/h y sube 0,5 km/h en cada bloque. Anota la última velocidad completada.',
    campos: [C('vift', 'VIFT', 'km/h')], principal: 'vift', unidad: 'km/h', mejor: 'mas' },

  // Fuerza
  { id: 'rm_directo', cat: 'fuerza', nombre: '1RM directo', mide: 'Fuerza máxima en un ejercicio',
    protocolo: 'Calentamiento progresivo y hasta 5 intentos subiendo el peso hasta la máxima repetición con buena técnica. Indica el ejercicio en las notas.',
    campos: [C('kg', 'Peso levantado', 'kg'), C('peso', 'Peso corporal', 'kg')], calc: (d) => (d.kg && d.peso ? [{ label: 'Fuerza relativa', valor: `${r1(d.kg / d.peso)} × peso corporal` }] : []),
    principal: 'kg', unidad: 'kg', mejor: 'mas', ejercicio: true },
  { id: 'rm_estimado', cat: 'fuerza', nombre: '1RM estimado por repeticiones', mide: 'Fuerza máxima sin ir al fallo con cargas máximas',
    protocolo: 'Con una carga que permita 3–10 repeticiones, haz el máximo de repeticiones con buena técnica. Indica el ejercicio en las notas.',
    campos: [C('kg', 'Peso', 'kg'), C('reps', 'Repeticiones', '')],
    calc: (d) => (d.kg && d.reps ? [{ label: '1RM estimado', valor: `${Math.round(d.kg * (1 + d.reps / 30))} kg (Epley) · ${Math.round(d.kg * (36 / (37 - d.reps)))} kg (Brzycki)` }] : []),
    principal: 'kg', unidad: 'kg', mejor: 'mas', ejercicio: true },
  { id: 'dinamometria', cat: 'fuerza', nombre: 'Dinamometría manual (agarre)', mide: 'Fuerza general y marcador de salud',
    protocolo: 'De pie, brazo estirado al lado del cuerpo, aprieta el dinamómetro 3–5 s. 3 intentos por mano y anota el mejor.',
    campos: LADOS('kg'), calc: lsi, principal: 'der', unidad: 'kg', mejor: 'mas' },
  { id: 'imtp', cat: 'fuerza', nombre: 'Tracción isométrica a medio muslo (IMTP)', mide: 'Fuerza isométrica máxima con plataforma o dinamómetro',
    protocolo: 'Barra fija a medio muslo, posición de segundo tirón. Tira 3–5 s lo más fuerte posible. Mejor de 3 intentos.',
    campos: [C('n', 'Fuerza pico', 'N o kg')], principal: 'n', unidad: 'N', mejor: 'mas' },

  // Potencia
  { id: 'wingate', cat: 'potencia', nombre: 'Test de Wingate (30 s en bici)', mide: 'Potencia y capacidad anaeróbica',
    protocolo: 'Calentamiento de 5–10 min. Después, 30 s a tope en bici (cicloergómetro, rodillo o bici con potenciómetro como SRM) con una carga de ~7,5 % del peso corporal (o la del laboratorio). Copia del informe la potencia pico, la media y la mínima (o los últimos 5 s).',
    campos: [C('pico', 'Potencia pico', 'W'), C('media', 'Potencia media (30 s)', 'W'), C('minimo', 'Potencia mínima / últimos 5 s', 'W'), C('peso', 'Peso corporal', 'kg'), C('cadencia', 'Cadencia media', 'rpm')],
    calc: (d) => [
      d.pico && d.peso && { label: 'Potencia pico relativa', valor: `${r1(d.pico / d.peso)} W/kg` },
      d.media && d.peso && { label: 'Potencia media relativa (capacidad anaeróbica)', valor: `${r1(d.media / d.peso)} W/kg` },
      d.pico && d.minimo && { label: 'Índice de fatiga', valor: `${r1(((d.pico - d.minimo) / d.pico) * 100)} %`, nota: '(pico − mínimo) / pico' },
      d.media && { label: 'Trabajo total', valor: `${r1((d.media * 30) / 1000)} kJ` },
    ].filter(Boolean),
    principal: 'media', unidad: 'W', mejor: 'mas' },
  { id: 'cmj', cat: 'potencia', nombre: 'Salto con contramovimiento (CMJ)', mide: 'Potencia de piernas (ciclo de estiramiento-acortamiento)',
    protocolo: 'Manos en la cadera, baja y salta lo más alto posible. Mide con app (My Jump) o plataforma. Mejor de 3.',
    campos: [C('cm', 'Altura', 'cm'), C('peso', 'Peso corporal', 'kg')],
    calc: (d) => (d.cm && d.peso ? [{ label: 'Potencia estimada', valor: `${Math.round(60.7 * d.cm + 45.3 * d.peso - 2055)} W`, nota: 'Sayers' }] : []),
    principal: 'cm', unidad: 'cm', mejor: 'mas' },
  { id: 'sj', cat: 'potencia', nombre: 'Squat jump (SJ)', mide: 'Potencia concéntrica pura',
    protocolo: 'Baja a 90°, quédate 2 s quieto y salta sin rebote. Manos en la cadera. Mejor de 3.',
    campos: [C('cm', 'Altura', 'cm')], principal: 'cm', unidad: 'cm', mejor: 'mas' },
  { id: 'salto_horizontal', cat: 'potencia', nombre: 'Salto horizontal a pies juntos', mide: 'Potencia de tren inferior (sin material)',
    protocolo: 'Desde parado, salta hacia delante lo más lejos posible y aguanta la caída. Mide hasta el talón más atrasado. Mejor de 3.',
    campos: [C('cm', 'Distancia', 'cm')], principal: 'cm', unidad: 'cm', mejor: 'mas' },
  { id: 'lanzamiento_balon', cat: 'potencia', nombre: 'Lanzamiento de balón medicinal', mide: 'Potencia de tren superior',
    protocolo: 'Sentado contra la pared, lanza un balón de 3 kg (2 kg mujeres) desde el pecho. Mejor de 3.',
    campos: [C('m', 'Distancia', 'm')], principal: 'm', unidad: 'm', mejor: 'mas' },
  { id: 'rsi', cat: 'potencia', nombre: 'Drop jump (RSI)', mide: 'Reactividad: saltar alto tocando poco el suelo',
    protocolo: 'Déjate caer desde un cajón de 30 cm y rebota lo más alto y rápido posible. Necesitas app o plataforma.',
    campos: [C('cm', 'Altura del salto', 'cm'), C('ms', 'Tiempo de contacto', 'ms')],
    calc: (d) => (d.cm && d.ms ? [{ label: 'RSI', valor: `${r1(d.cm / 100 / (d.ms / 1000))}`, nota: '> 2 es bueno' }] : []),
    principal: 'cm', unidad: 'cm', mejor: 'mas' },

  // Velocidad
  { id: 'sprint_10', cat: 'velocidad', nombre: 'Sprint 10 m', mide: 'Aceleración',
    protocolo: 'Salida de parado a 30 cm de la línea. Mejor de 3 con 2–3 min de descanso.', campos: [C('s', 'Tiempo', 's')], principal: 's', unidad: 's', mejor: 'menos' },
  { id: 'sprint_30', cat: 'velocidad', nombre: 'Sprint 30 m', mide: 'Velocidad máxima',
    protocolo: 'Salida de parado. Mejor de 3 con descanso completo.', campos: [C('s', 'Tiempo', 's')],
    calc: (d) => (d.s ? [{ label: 'Velocidad media', valor: `${r1((30 / d.s) * 3.6)} km/h` }] : []), principal: 's', unidad: 's', mejor: 'menos' },
  { id: 'tapping', cat: 'velocidad', nombre: 'Tapping (velocidad gestual)', mide: 'Frecuencia de movimiento de brazos o piernas',
    protocolo: 'Tocar alternativamente dos dianas lo más rápido posible durante el tiempo marcado (p. ej. 10 s). Un ciclo = tocar las dos. Indica el protocolo en las notas para comparar siempre igual.', campos: [C('ciclos', 'Ciclos', '')], principal: 'ciclos', unidad: 'ciclos', mejor: 'mas' },
  { id: 't_test', cat: 'velocidad', nombre: 'T-test de agilidad', mide: 'Cambios de dirección',
    protocolo: '10 m hacia delante, 5 m lateral a la izquierda, 10 m lateral a la derecha, 5 m a la izquierda y 10 m hacia atrás.',
    campos: [C('s', 'Tiempo', 's')], principal: 's', unidad: 's', mejor: 'menos' },
  { id: 'test_505', cat: 'velocidad', nombre: 'Test 5-0-5', mide: 'Cambio de dirección de 180° por cada pierna',
    protocolo: 'Lanzado desde 10 m, se cronometran 5 m de ida, el giro de 180° y 5 m de vuelta. Con cada pierna.',
    campos: LADOS('s'), calc: (d) => (d.izq && d.der ? [{ label: 'Diferencia entre lados', valor: `${Math.round((Math.abs(d.izq - d.der) / Math.min(d.izq, d.der)) * 100)} %` }] : []),
    principal: 'der', unidad: 's', mejor: 'menos' },

  // Resistencia muscular y core
  { id: 'flexiones_max', cat: 'resistencia', nombre: 'Flexiones máximas', mide: 'Resistencia de empuje',
    protocolo: 'Máximo de flexiones seguidas con técnica correcta (pecho a un puño del suelo, cuerpo recto).', campos: [C('reps', 'Repeticiones', '')], principal: 'reps', unidad: 'reps', mejor: 'mas' },
  { id: 'dominadas_max', cat: 'resistencia', nombre: 'Dominadas máximas', mide: 'Resistencia de tirón',
    protocolo: 'Desde brazos estirados hasta la barbilla por encima de la barra, sin balanceo.', campos: [C('reps', 'Repeticiones', '')], principal: 'reps', unidad: 'reps', mejor: 'mas' },
  { id: 'sentadillas_1min', cat: 'resistencia', nombre: 'Sentadillas en 1 minuto', mide: 'Resistencia de piernas',
    protocolo: 'Máximo de sentadillas con muslo paralelo al suelo en 60 s.', campos: [C('reps', 'Repeticiones', '')], principal: 'reps', unidad: 'reps', mejor: 'mas' },
  { id: 'biering', cat: 'resistencia', nombre: 'Biering-Sørensen (lumbares)', mide: 'Resistencia de la musculatura lumbar',
    protocolo: 'Tumbado boca abajo con la cadera en el borde del banco y las piernas sujetas. Mantén el tronco horizontal todo lo posible. Menos de 3 min se asocia a más dolor lumbar.',
    campos: [C('s', 'Tiempo', 's')], principal: 's', unidad: 's', mejor: 'mas' },
  { id: 'mcgill', cat: 'resistencia', nombre: 'Batería de core de McGill', mide: 'Resistencia y equilibrio del core',
    protocolo: 'Tiempo máximo en flexores (60°), extensores (Sørensen) y plancha lateral de cada lado.',
    campos: [C('flex', 'Flexores', 's'), C('ext', 'Extensores', 's'), C('izq', 'Plancha lateral izquierda', 's'), C('der', 'Plancha lateral derecha', 's')],
    calc: (d) => [
      d.flex && d.ext && { label: 'Flexores / extensores', valor: r1(d.flex / d.ext), nota: 'Ideal < 1,0' },
      d.izq && d.der && { label: 'Plancha derecha / izquierda', valor: r1(d.der / d.izq), nota: 'Ideal entre 0,95 y 1,05' },
    ].filter(Boolean), principal: 'ext', unidad: 's', mejor: 'mas' },
  { id: 'wall_sit', cat: 'resistencia', nombre: 'Sentadilla isométrica en pared (wall sit 90°)', mide: 'Resistencia isométrica de cuádriceps',
    protocolo: 'Espalda apoyada en la pared, rodillas y caderas a 90° y brazos sin apoyar en las piernas. Se para al perder los 90°. Si se usa carga extra, apúntala en las notas.', campos: [C('s', 'Tiempo', 's')], principal: 's', unidad: 's', mejor: 'mas' },
  { id: 'plancha', cat: 'resistencia', nombre: 'Plancha frontal máxima', mide: 'Resistencia del core anterior',
    protocolo: 'Antebrazos y puntas de los pies, cuerpo recto. Se para al perder la posición.', campos: [C('s', 'Tiempo', 's')], principal: 's', unidad: 's', mejor: 'mas' },

  // Movilidad
  { id: 'sit_reach', cat: 'movilidad', nombre: 'Sit and reach', mide: 'Flexibilidad de isquios y zona lumbar',
    protocolo: 'Sentado con piernas estiradas y pies contra el cajón, lleva las manos hacia delante lo más lejos posible y aguanta 2 s.',
    campos: [C('cm', 'Distancia', 'cm')], principal: 'cm', unidad: 'cm', mejor: 'mas' },
  { id: 'lunge_test', cat: 'movilidad', nombre: 'Lunge test (rodilla a la pared)', mide: 'Flexión dorsal de tobillo en carga',
    protocolo: 'Pie mirando a la pared, lleva la rodilla a tocarla sin levantar el talón. Mide la distancia máxima del dedo gordo a la pared. Menos de 9–10 cm es limitado.',
    campos: LADOS('cm'), calc: lsi, principal: 'der', unidad: 'cm', mejor: 'mas' },
  { id: 'thomas', cat: 'movilidad', nombre: 'Test de Thomas', mide: 'Acortamiento de flexores de cadera y recto femoral',
    protocolo: 'Tumbado al borde de la camilla, abraza una rodilla. Mira si el muslo contrario sube (psoas) o la rodilla se estira (recto femoral). 0 = normal, 1 = acortado.',
    campos: LADOS(''), principal: 'der', unidad: '', mejor: 'menos' },
  { id: 'aslr', cat: 'movilidad', nombre: 'Elevación de pierna recta activa (ASLR)', mide: 'Movilidad de isquios y control lumbopélvico',
    protocolo: 'Tumbado boca arriba, sube una pierna recta lo más alto posible sin doblarla. Mide el ángulo con una app.',
    campos: LADOS('°'), calc: lsi, principal: 'der', unidad: '°', mejor: 'mas' },
  { id: 'hombro_re', cat: 'movilidad', nombre: 'Rotación interna y externa de hombro', mide: 'Rango de rotación del hombro (lanzadores, overhead)',
    protocolo: 'Tumbado, brazo a 90°, codo a 90°. Mide la rotación externa e interna con app o goniómetro.',
    campos: [C('re_izq', 'RE izquierda', '°'), C('re_der', 'RE derecha', '°'), C('ri_izq', 'RI izquierda', '°'), C('ri_der', 'RI derecha', '°')],
    calc: (d) => (d.re_izq && d.re_der && d.ri_izq && d.ri_der ? [{ label: 'Diferencia de arco total', valor: `${Math.abs(d.re_izq + d.ri_izq - (d.re_der + d.ri_der))}°`, nota: '> 5° se asocia a más riesgo' }] : []),
    principal: 're_der', unidad: '°', mejor: 'mas' },
  { id: 'fms', cat: 'movilidad', nombre: 'Functional Movement Screen (FMS)', mide: 'Calidad de 7 patrones de movimiento',
    protocolo: 'Sentadilla profunda, paso de valla, zancada en línea, movilidad de hombro, elevación de pierna recta, flexión de estabilidad y estabilidad rotatoria. Cada uno de 0 a 3.',
    campos: [C('total', 'Puntuación total', '/21')], calc: (d) => (d.total ? [{ label: 'Lectura', valor: d.total <= 14 ? '≤ 14: revisar asimetrías y patrones' : 'Buena calidad de movimiento' }] : []),
    principal: 'total', unidad: 'puntos', mejor: 'mas' },

  // Equilibrio
  { id: 'y_balance', cat: 'equilibrio', nombre: 'Y-Balance test', mide: 'Control y equilibrio dinámico de pierna',
    protocolo: 'Apoyado en una pierna, alcanza con la otra hacia delante, posteromedial y posterolateral. Suma las 3 distancias, divídelo por 3 veces la longitud de la pierna y multiplica por 100.',
    campos: [C('izq', 'Compuesto izquierda', '%'), C('der', 'Compuesto derecha', '%'), C('ant_dif', 'Diferencia en anterior', 'cm')],
    calc: (d) => [...lsi(d), d.ant_dif != null && d.ant_dif !== '' && { label: 'Alcance anterior', valor: `${d.ant_dif} cm de diferencia`, nota: '> 4 cm se asocia a más riesgo' }].filter(Boolean),
    principal: 'der', unidad: '%', mejor: 'mas' },
  { id: 'monopodal', cat: 'equilibrio', nombre: 'Apoyo monopodal con ojos cerrados', mide: 'Equilibrio estático y propiocepción',
    protocolo: 'Sobre una pierna, manos en la cadera y ojos cerrados. Máximo 60 s.', campos: LADOS('s'), calc: lsi, principal: 'der', unidad: 's', mejor: 'mas' },

  // Composición
  { id: 'pliegues', cat: 'composicion', nombre: 'Pliegues cutáneos (6 pliegues)', mide: '% graso estimado',
    protocolo: 'Tríceps, subescapular, suprailíaco, abdominal, muslo y pierna, en el lado derecho. Mide cada uno 2–3 veces con el plicómetro.',
    campos: [C('suma', 'Suma de 6 pliegues', 'mm')], principal: 'suma', unidad: 'mm', mejor: 'menos' },
  { id: 'perimetros', cat: 'composicion', nombre: 'Perímetros', mide: 'Cambios de volumen (cintura, cadera, brazo, muslo)',
    protocolo: 'Con cinta métrica, de pie y relajado.', campos: [C('cintura', 'Cintura', 'cm'), C('cadera', 'Cadera', 'cm'), C('brazo', 'Brazo contraído', 'cm'), C('muslo', 'Muslo', 'cm')],
    calc: (d) => (d.cintura && d.cadera ? [{ label: 'Índice cintura/cadera', valor: (d.cintura / d.cadera).toFixed(2) }] : []), principal: 'cintura', unidad: 'cm', mejor: 'menos' },

  // Readaptación
  { id: 'hop_simple', cat: 'readaptacion', nombre: 'Single hop (salto a una pierna)', mide: 'Simetría y confianza tras lesión de rodilla o tobillo',
    protocolo: 'Salto hacia delante a una pierna, aguantando la caída 2 s. Mejor de 3 con cada pierna.', campos: LADOS('cm'), calc: lsi, principal: 'der', unidad: 'cm', mejor: 'mas' },
  { id: 'hop_triple', cat: 'readaptacion', nombre: 'Triple hop', mide: 'Simetría de potencia y control a una pierna',
    protocolo: 'Tres saltos seguidos a una pierna, aguantando la caída final.', campos: LADOS('cm'), calc: lsi, principal: 'der', unidad: 'cm', mejor: 'mas' },
  { id: 'heel_raise', cat: 'readaptacion', nombre: 'Elevaciones de talón a una pierna', mide: 'Resistencia del tríceps sural (Aquiles, tobillo)',
    protocolo: 'De pie a una pierna en un escalón, sube y baja el talón al ritmo de 1 por segundo hasta el fallo. Lo normal son más de 25.',
    campos: LADOS('reps'), calc: lsi, principal: 'der', unidad: 'reps', mejor: 'mas' },
  { id: 'fuerza_cuadriceps', cat: 'readaptacion', nombre: 'Fuerza de cuádriceps por lados', mide: 'Simetría de fuerza (LCA, menisco, tendón rotuliano)',
    protocolo: 'Dinamómetro en extensión de rodilla a 60–90°, o máquina de extensión a una pierna (RM). 3 intentos por lado.', campos: LADOS('kg'), calc: lsi, principal: 'der', unidad: 'kg', mejor: 'mas' },
  { id: 'fuerza_isquios', cat: 'readaptacion', nombre: 'Fuerza de isquios (nórdico o dinamómetro)', mide: 'Simetría de fuerza de isquios',
    protocolo: 'Dinamómetro en curl a 90° o plataforma de nórdico. 3 intentos por lado.', campos: LADOS('kg'), calc: lsi, principal: 'der', unidad: 'kg', mejor: 'mas' },
  { id: 'askling_h', cat: 'readaptacion', nombre: 'Askling H-test', mide: 'Si el isquio está listo para esprintar',
    protocolo: 'Tumbado boca arriba, eleva la pierna recta lo más rápido posible. Valora la inseguridad de 0 a 10 (0 = ninguna). Para volver, debe ser 0.',
    campos: LADOS('/10'), principal: 'der', unidad: '/10', mejor: 'menos' },
  { id: 'aductores_squeeze', cat: 'readaptacion', nombre: 'Squeeze test de aductores', mide: 'Fuerza de aductores (pubalgia, ingle)',
    protocolo: 'Tumbado, rodillas a 45°, aprieta un esfigmomanómetro o dinamómetro entre las rodillas. Anota también el dolor.',
    campos: [C('valor', 'Fuerza', 'mmHg o kg'), C('dolor', 'Dolor', '/10')], principal: 'valor', unidad: '', mejor: 'mas' },
  { id: 'ckcuest', cat: 'readaptacion', nombre: 'CKCUEST (estabilidad de hombro)', mide: 'Estabilidad del hombro en cadena cerrada',
    protocolo: 'En posición de flexión con las manos a 91 cm, toca la mano contraria alternando durante 15 s. 3 intentos.',
    campos: [C('toques', 'Toques', '')], principal: 'toques', unidad: 'toques', mejor: 'mas' },
];
export const TEST = Object.fromEntries(TESTS.map((t) => [t.id, t]));

// Tests recomendados por zona de lesión
export const TESTS_ZONA = {
  'Rodilla': ['fuerza_cuadriceps', 'hop_simple', 'hop_triple', 'y_balance', 'lunge_test'],
  'Tobillo': ['lunge_test', 'heel_raise', 'y_balance', 'monopodal', 'hop_simple'],
  'Hombro': ['hombro_re', 'ckcuest', 'dinamometria'],
  'Zona lumbar': ['biering', 'mcgill', 'aslr'],
  'Cadera': ['aductores_squeeze', 'thomas', 'y_balance'],
  'Isquiotibiales': ['askling_h', 'fuerza_isquios', 'aslr'],
  'Codo o muñeca': ['dinamometria'],
  'Cuello': [],
};

export const valorNum = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
export const principalDe = (r) => {
  const t = TEST[r.test]; const d = r.datos || {};
  if (!t) return null;
  const v = d[t.principal];
  if (v == null || v === '') return null;
  return { valor: v, unidad: t.campos.find((c) => c.k === t.principal)?.unidad || t.unidad };
};
