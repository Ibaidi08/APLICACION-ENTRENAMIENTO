-- Preguntas extra del wellness (horas de sueño, ganas de entrenar, alimentación, enfermedad, dolor localizado, regla).
-- Se guardan en una columna aparte y no cambian la puntuación /25.
alter table public.wellness add column if not exists extra jsonb not null default '{}'::jsonb;
