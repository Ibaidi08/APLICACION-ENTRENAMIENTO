-- Sexo (opcional) para comparar los tests con los valores de referencia.
-- Pégalo en Supabase > SQL Editor > New query > Run.
alter table public.profiles add column if not exists sexo text check (sexo in ('hombre','mujer'));
