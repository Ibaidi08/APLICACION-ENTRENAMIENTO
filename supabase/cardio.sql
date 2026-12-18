-- Cardio por zonas. Pégalo en Supabase > SQL Editor > New query > Run.
-- Se puede ejecutar más de una vez sin problema.
alter table public.profiles add column if not exists fc_reposo int check (fc_reposo between 30 and 120);
alter table public.profiles add column if not exists fc_max int check (fc_max between 120 and 230);
alter table public.sesiones add column if not exists bloques jsonb not null default '[]';
alter table public.sesiones add column if not exists deporte text;
alter table public.sesiones add column if not exists distancia_km numeric;
alter table public.sesiones add column if not exists fc_media int;
alter table public.sesiones add column if not exists min_zonas numeric[];
