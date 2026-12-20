-- Nutrición: ajustes en el perfil y registro de comidas.
-- Pégalo en Supabase > SQL Editor > New query > Run. Se puede ejecutar más de una vez.
alter table public.profiles add column if not exists nutricion jsonb not null default '{}';

create table if not exists public.comidas (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  fecha date not null default current_date,
  momento text not null default 'Otro',
  nombre text not null,
  gramos numeric,
  kcal numeric not null default 0,
  prot numeric not null default 0,
  carb numeric not null default 0,
  grasa numeric not null default 0,
  creado timestamptz not null default now()
);
create index if not exists comidas_usuario_fecha on public.comidas (usuario_id, fecha);

alter table public.comidas enable row level security;
drop policy if exists comidas_todo on public.comidas;
create policy comidas_todo on public.comidas for all
  using (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id))
  with check (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id));

grant select, insert, update, delete on public.comidas to authenticated;
grant usage, select on all sequences in schema public to authenticated;
