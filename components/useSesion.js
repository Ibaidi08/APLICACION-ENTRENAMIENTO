'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

// Devuelve { user, perfil, cargando, recargar }. Si no hay sesión, manda a /login.
export function useSesion() {
  const router = useRouter();
  const [estado, setEstado] = useState({ user: null, perfil: null, cargando: true });

  const cargar = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) { router.replace('/login'); return; }
    const { data: perfil } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
    setEstado({ user: data.user, perfil, cargando: false });
  };

  useEffect(() => { cargar(); }, []);
  return { ...estado, recargar: cargar };
}
