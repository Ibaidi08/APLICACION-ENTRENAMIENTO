'use client';
import Pantalla from '@/components/Pantalla';
import NavEntreno from '@/components/NavEntreno';
import ListaSesiones from '@/components/ListaSesiones';
import { useSesion } from '@/components/useSesion';

export default function Entrenar() {
  const { user, perfil } = useSesion();
  return (
    <Pantalla titulo="Entrenamiento" subtitulo="Fuerza" perfil={perfil}>
      <NavEntreno />
      <ListaSesiones user={user} tipo="fuerza" />
    </Pantalla>
  );
}
