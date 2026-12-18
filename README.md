# Entreno

App web instalable (PWA) para gestionar entrenamiento de fuerza, cardio y movilidad, wellness diario y lesiones, con vista de usuario y vista de entrenador.

Tecnología: Next.js + Supabase (base de datos y usuarios) + Vercel (publicación). Todo en planes gratuitos.

## Puesta en marcha

1. **Supabase**: crea un proyecto (región Europa). En *SQL Editor* pega el contenido de `supabase/schema.sql` y pulsa *Run*.
2. En Supabase > *Project Settings* > *API* copia la *Project URL* y la clave *anon public*.
3. **Vercel**: importa este repositorio y añade dos variables de entorno:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `NEXT_PUBLIC_SUPABASE_ANON_KEY` con la clave anon)
4. Abre la web, crea tu cuenta y en *Mis datos* elige "Entrenador" y ponte como tu propio entrenador.

## Pantallas (fase 1)

- Inicio: datos, % de cumplimiento semanal, sesiones de hoy y wellness.
- Calendario mensual con las sesiones por tipo.
- Sesión: registro de kg, reps y RIR por serie, 1RM estimado y RPE de la sesión (sRPE).
- Wellness diario (McLean, 5 ítems).
- Mis lesiones: ficha con lo que dice el informe y restricciones que ocultan ejercicios.
- Mis datos: peso, altura, % graso, objetivo, entrenador y tipo de cuenta.
- Entrenador: clientes, creador de sesiones con biblioteca filtrada por lesiones y asignación por fecha.
