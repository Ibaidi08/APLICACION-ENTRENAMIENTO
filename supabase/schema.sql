-- Esquema de la fase 1. Pégalo entero en Supabase > SQL Editor > New query > Run.

-- Perfiles: uno por usuario. rol = 'usuario' o 'entrenador'.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null default '',
  rol text not null default 'usuario' check (rol in ('usuario','entrenador')),
  entrenador_id uuid references public.profiles(id),
  peso_kg numeric, altura_cm numeric, grasa_pct numeric,
  fecha_nacimiento date, objetivo text,
  creado timestamptz not null default now()
);

-- Biblioteca de ejercicios (compartida; la mantiene el entrenador).
create table if not exists public.ejercicios (
  id bigint generated always as identity primary key,
  nombre text not null,
  grupo text,
  video_url text,
  evitar_si text[] not null default '{}',   -- restricciones que lo contraindican
  creado_por uuid references public.profiles(id)
);

-- Sesiones planificadas para un día.
create table if not exists public.sesiones (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  entrenador_id uuid references public.profiles(id),
  fecha date not null,
  hora time,
  tipo text not null default 'fuerza' check (tipo in ('fuerza','cardio','movilidad')),
  titulo text not null,
  duracion_min int,
  rpe int check (rpe between 1 and 10),
  completada boolean not null default false,
  notas text
);

-- Ejercicios dentro de una sesión.
create table if not exists public.sesion_ejercicios (
  id bigint generated always as identity primary key,
  sesion_id bigint not null references public.sesiones(id) on delete cascade,
  orden int not null default 0,
  nombre text not null,
  series int not null default 3,
  reps text not null default '10',
  intensidad text,          -- ej. "RIR 2", "75% 1RM", "Z2"
  descanso text,
  ejercicio_id bigint references public.ejercicios(id)
);

-- Registro de cada serie hecha.
create table if not exists public.series_hechas (
  id bigint generated always as identity primary key,
  sesion_ejercicio_id bigint not null references public.sesion_ejercicios(id) on delete cascade,
  n int not null,
  kg numeric, reps int, rir int,
  hecha boolean not null default false,
  unique (sesion_ejercicio_id, n)
);

-- Wellness diario (McLean, 1-5; 5 = mejor).
create table if not exists public.wellness (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  fecha date not null default current_date,
  fatiga int, sueno int, dolor int, estres int, animo int,
  unique (usuario_id, fecha)
);

-- Ficha de lesiones (lo que pone el informe, sin subir el documento).
create table if not exists public.lesiones (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  zona text not null, diagnostico text, fecha_informe date,
  fase text, dolor int check (dolor between 0 and 10),
  restricciones text[] not null default '{}',
  activa boolean not null default true,
  creado timestamptz not null default now()
);

-- Crea el perfil automáticamente al registrarse.
create or replace function public.nuevo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nombre) values (new.id, coalesce(new.raw_user_meta_data->>'nombre', ''));
  return new;
end $$;
drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users for each row execute function public.nuevo_usuario();

-- Perfiles de usuarios que se registraron antes de crear las tablas.
insert into public.profiles (id, nombre)
select id, coalesce(raw_user_meta_data->>'nombre', '') from auth.users
where id not in (select id from public.profiles);

-- ¿Es el usuario actual el entrenador de este usuario?
create or replace function public.soy_su_entrenador(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = uid and entrenador_id = auth.uid());
$$;
create or replace function public.soy_entrenador() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and rol = 'entrenador');
$$;

-- Seguridad: cada uno ve lo suyo; el entrenador ve lo de sus clientes.
alter table public.profiles enable row level security;
alter table public.ejercicios enable row level security;
alter table public.sesiones enable row level security;
alter table public.sesion_ejercicios enable row level security;
alter table public.series_hechas enable row level security;
alter table public.wellness enable row level security;
alter table public.lesiones enable row level security;

drop policy if exists perfil_ver on public.profiles;
create policy perfil_ver on public.profiles for select using (id = auth.uid() or entrenador_id = auth.uid() or rol = 'entrenador');
drop policy if exists perfil_crear on public.profiles;
create policy perfil_crear on public.profiles for insert with check (id = auth.uid());
drop policy if exists perfil_editar on public.profiles;
create policy perfil_editar on public.profiles for update using (id = auth.uid() or entrenador_id = auth.uid());

drop policy if exists ej_ver on public.ejercicios;
create policy ej_ver on public.ejercicios for select using (auth.uid() is not null);
drop policy if exists ej_escribir on public.ejercicios;
create policy ej_escribir on public.ejercicios for all using (public.soy_entrenador()) with check (public.soy_entrenador());

drop policy if exists ses_todo on public.sesiones;
create policy ses_todo on public.sesiones for all
  using (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id))
  with check (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id));

drop policy if exists sesej_todo on public.sesion_ejercicios;
create policy sesej_todo on public.sesion_ejercicios for all
  using (exists (select 1 from sesiones s where s.id = sesion_id and (s.usuario_id = auth.uid() or public.soy_su_entrenador(s.usuario_id))))
  with check (exists (select 1 from sesiones s where s.id = sesion_id and (s.usuario_id = auth.uid() or public.soy_su_entrenador(s.usuario_id))));

drop policy if exists series_todo on public.series_hechas;
create policy series_todo on public.series_hechas for all
  using (exists (select 1 from sesion_ejercicios e join sesiones s on s.id = e.sesion_id where e.id = sesion_ejercicio_id and (s.usuario_id = auth.uid() or public.soy_su_entrenador(s.usuario_id))))
  with check (exists (select 1 from sesion_ejercicios e join sesiones s on s.id = e.sesion_id where e.id = sesion_ejercicio_id and (s.usuario_id = auth.uid() or public.soy_su_entrenador(s.usuario_id))));

drop policy if exists well_todo on public.wellness;
create policy well_todo on public.wellness for all
  using (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id))
  with check (usuario_id = auth.uid());

drop policy if exists les_todo on public.lesiones;
create policy les_todo on public.lesiones for all
  using (usuario_id = auth.uid() or public.soy_su_entrenador(usuario_id))
  with check (usuario_id = auth.uid());

-- Ejercicios de ejemplo para empezar.
insert into public.ejercicios (nombre, grupo, evitar_si)
select * from (values
  ('Sentadilla trasera','Pierna',array['Sin flexión de rodilla con carga']),
  ('Peso muerto rumano','Cadena posterior',array[]::text[]),
  ('Zancada búlgara','Pierna',array['Sin flexión de rodilla con carga','Sin zancadas']),
  ('Saltos al cajón','Potencia',array['Sin saltos']),
  ('Curl femoral nórdico','Isquios',array[]::text[]),
  ('Elevación de gemelo','Gemelo',array[]::text[]),
  ('Plancha lateral','Core',array[]::text[]),
  ('Hip thrust','Glúteo',array[]::text[]),
  ('Sentadilla isométrica en pared','Cuádriceps',array[]::text[]),
  ('Puente de glúteo a una pierna','Glúteo',array[]::text[]),
  ('Press banca','Empuje',array['Sin carga en hombro']),
  ('Remo con mancuerna','Tirón',array[]::text[]),
  ('Dominadas','Tirón',array['Sin carga en hombro']),
  ('Pallof press','Core',array[]::text[])
) v where not exists (select 1 from public.ejercicios);

-- Permisos para usuarios con sesión iniciada (la seguridad fila a fila la ponen las políticas de arriba).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- Cambios del 18/12: varios objetivos y perímetro de cintura.
alter table public.profiles add column if not exists objetivos text[] not null default '{}';
alter table public.profiles add column if not exists cintura_cm numeric;

-- Cardio por zonas (18/12): pulso del usuario y sesiones por bloques.
alter table public.profiles add column if not exists fc_reposo int check (fc_reposo between 30 and 120);
alter table public.profiles add column if not exists fc_max int check (fc_max between 120 and 230);
alter table public.sesiones add column if not exists bloques jsonb not null default '[]';
alter table public.sesiones add column if not exists deporte text;
alter table public.sesiones add column if not exists distancia_km numeric;
alter table public.sesiones add column if not exists fc_media int;
alter table public.sesiones add column if not exists min_zonas numeric[];

-- Tests de valoración (18/12)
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

alter table public.profiles add column if not exists sexo text check (sexo in ('hombre','mujer'));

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
-- Preguntas extra del wellness (horas de sueño, ganas de entrenar, alimentación, enfermedad, dolor localizado, regla).
-- Se guardan en una columna aparte y no cambian la puntuación /25.
alter table public.wellness add column if not exists extra jsonb not null default '{}'::jsonb;

-- Importar actividades del reloj (22/12)
alter table public.sesiones add column if not exists fc_max int;
alter table public.sesiones add column if not exists desnivel_m int;
alter table public.sesiones add column if not exists calorias int;
alter table public.sesiones add column if not exists origen text;
alter table public.sesiones add column if not exists externo_id text;
alter table public.sesiones add column if not exists serie jsonb;
create index if not exists sesiones_externo_idx on public.sesiones (usuario_id, externo_id);
