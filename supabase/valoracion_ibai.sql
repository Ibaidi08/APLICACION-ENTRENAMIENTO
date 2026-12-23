-- Resultados de la memoria de prácticas de Valoración de la condición física
-- y del informe anaeróbico del Basque Team (27/11/2026).
-- Pégalo en Supabase > SQL Editor > New query > Run. Solo hay que ejecutarlo una vez.
-- Busca tu perfil por el nombre; si hay más de uno que empiece por "Ibai", se para sin guardar nada.
do $$
declare
  yo uuid;
  n int;
  f date := '2026-12-23';  -- fecha de las prácticas (cámbiala si quieres)
begin
  select count(*) into n from public.profiles where nombre ilike 'Ibai%';
  if n <> 1 then raise exception 'Hay % perfiles que empiezan por Ibai: cambia el filtro del nombre', n; end if;
  select id into yo from public.profiles where nombre ilike 'Ibai%';

  insert into public.tests_resultados (usuario_id, fecha, test, datos, notas) values
    -- 1. Fuerza (1RM estimado por repeticiones)
    (yo, f, 'rm_estimado', '{"kg": 60, "reps": 8}', 'Press banca'),
    (yo, f, 'rm_estimado', '{"kg": 90, "reps": 5}', 'Sentadilla'),
    (yo, f, 'rm_estimado', '{"kg": 110, "reps": 2}', 'Peso muerto'),
    -- 2. Isométrico
    (yo, f, 'wall_sit', '{"s": 74.34}', 'Isohold wall squat 90º (1:14,34)'),
    -- 3. Saltos
    (yo, f, 'salto_horizontal', '{"cm": 216}', null),
    (yo, f, 'cmj', '{"cm": 34.4, "peso": 69}', null),
    (yo, f, 'sj', '{"cm": 33.3}', null),
    -- 4. Balón medicinal
    (yo, f, 'lanzamiento_balon', '{"m": 6}', 'Por encima de la cabeza'),
    (yo, f, 'lanzamiento_balon', '{"m": 8}', 'Lateral derecho'),
    (yo, f, 'lanzamiento_balon', '{"m": 7.3}', 'Lateral izquierdo'),
    -- Velocidad
    (yo, f, 'sprint_30', '{"s": 4.45}', 'Desde parado'),
    (yo, f, 'sprint_30', '{"s": 3.73}', 'Lanzado (no comparable con el baremo, que es desde parado)'),
    (yo, f, 'tapping', '{"ciclos": 28}', null),
    -- Wingate (informe Basque Team, SRM)
    (yo, '2026-11-27', 'wingate', '{"pico": 843, "media": 510, "minimo": 254, "peso": 69, "cadencia": 108}', 'Basque Team, ergómetro SRM. Índice de fatiga del informe: 75,6 %');
end $$;
