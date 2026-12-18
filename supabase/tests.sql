-- Tests de valoración y umbrales de la prueba de esfuerzo.
-- Pégalo en Supabase > SQL Editor > New query > Run. Se puede ejecutar más de una vez.
alter table public.profiles add column if not exists fc_vt1 int;
alter table public.profiles add column if not exists fc_vt2 int;

create table if not exists public.tests_resultados (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  fecha date not null default current_date,
  test text not null,
  datos jsonb not null default '{}',
  notas text,
  creado_por uuid default auth.uid() references public.profiles(id),
  creado timestamptz not null default now()
);
create index if not exists tests_resultados_usuario on public.tests_resultados (usuario_id, fecha desc);

alter table public.tests_resultados enable row level security;
drop policy if exists tests_todo on public.tests_resultados;
create policy tests_todo on public.tests_resultados for all
  using (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id))
  with check (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id));

grant select, insert, update, delete on public.tests_resultados to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Sexo (opcional) para los valores de referencia de los tests.
alter table public.profiles add column if not exists sexo text check (sexo in ('hombre','mujer'));
