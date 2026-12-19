'use client';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import PanelAntropometria from '@/components/PanelAntropometria';

export default function Antropometria() {
  const { perfil } = useSesion();
  return (
    <Pantalla titulo="Mi cuerpo" subtitulo="Valoración antropométrica" perfil={perfil}>
      {perfil && <PanelAntropometria usuario={{ ...perfil, yo: true }} />}
    </Pantalla>
  );
}
