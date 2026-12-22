-- Importar actividades del reloj (Garmin .FIT, .TCX, .GPX).
-- Pégalo en Supabase > SQL Editor > New query > Run. Se puede ejecutar más de una vez.
alter table public.sesiones add column if not exists fc_max int;
alter table public.sesiones add column if not exists desnivel_m int;
alter table public.sesiones add column if not exists calorias int;
alter table public.sesiones add column if not exists origen text;
alter table public.sesiones add column if not exists externo_id text;
alter table public.sesiones add column if not exists serie jsonb;
create index if not exists sesiones_externo_idx on public.sesiones (usuario_id, externo_id);
notify pgrst, 'reload schema';
