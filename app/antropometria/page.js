'use client';
import Pantalla from '@/components/Pantalla';
import NavDatos from '@/components/NavDatos';
import { useSesion } from '@/components/useSesion';
import PanelAntropometria from '@/components/PanelAntropometria';

export default function Antropometria() {
  const { perfil } = useSesion();
  return (
    <Pantalla titulo="Mi cuerpo" subtitulo="Valoración antropométrica" perfil={perfil}>
      <NavDatos />
      {perfil && <PanelAntropometria usuario={{ ...perfil, yo: true }} />}
    </Pantalla>
  );
}
