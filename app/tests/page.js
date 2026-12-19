'use client';
import Pantalla from '@/components/Pantalla';
import NavDatos from '@/components/NavDatos';
import { useSesion } from '@/components/useSesion';
import PanelTests from '@/components/PanelTests';

export default function MisTests() {
  const { perfil, recargar } = useSesion();
  return (
    <Pantalla titulo="Mis tests" subtitulo="Valoración y evolución" perfil={perfil}>
      <NavDatos />
      {perfil && <PanelTests usuario={{ ...perfil, yo: true }} onPerfil={recargar} />}
    </Pantalla>
  );
}
