'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

// Devuelve { user, perfil, cargando, error, recargar }. Si no hay sesión, manda a /login.
// Si el usuario no tiene perfil (p. ej. se registró antes de crear las tablas), lo crea.
export function useSesion() {
  const router = useRouter();
  const [estado, setEstado] = useState({ user: null, perfil: null, cargando: true, error: null });

  const cargar = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) { router.replace('/login'); return; }
    let { data: perfil, error } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
    if (!perfil && !error) {
      const r = await supabase.from('profiles')
        .insert({ id: data.user.id, nombre: data.user.user_metadata?.nombre || data.user.email?.split('@')[0] || '' })
        .select().single();
      perfil = r.data; error = r.error;
    }
    setEstado({ user: data.user, perfil, cargando: false, error: error?.message || null });
  };

  useEffect(() => { cargar(); }, []);
  return { ...estado, recargar: cargar };
}
