-- Dietas y recetarios importados del nutricionista (PDF).
-- Pégalo en Supabase > SQL Editor > New query > Run. Se puede ejecutar más de una vez.
create table if not exists public.dietas (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  nombre text,
  plan jsonb not null default '{}',
  texto text,
  creado timestamptz not null default now()
);
create index if not exists dietas_usuario on public.dietas (usuario_id, creado desc);

alter table public.dietas enable row level security;
drop policy if exists dietas_todo on public.dietas;
create policy dietas_todo on public.dietas for all
  using (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id))
  with check (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id));

grant select, insert, update, delete on public.dietas to authenticated;
grant usage, select on all sequences in schema public to authenticated;
