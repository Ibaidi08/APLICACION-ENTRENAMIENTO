'use client';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import PanelProgreso from '@/components/PanelProgreso';

export default function Progreso() {
  const { perfil } = useSesion();
  return (
    <Pantalla titulo="Progreso" subtitulo="Tu evolución" volver="/" perfil={perfil}>
      {perfil && <PanelProgreso usuario={perfil} />}
    </Pantalla>
  );
}
