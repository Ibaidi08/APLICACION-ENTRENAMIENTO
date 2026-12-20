'use client';
import Pantalla from '@/components/Pantalla';
import { useSesion } from '@/components/useSesion';
import PanelNutricion from '@/components/PanelNutricion';

export default function Nutricion() {
  const { perfil } = useSesion();
  return (
    <Pantalla titulo="Nutrición" subtitulo="Calorías y macros del día" perfil={perfil}>
      {perfil && <PanelNutricion key={perfil.id} usuario={perfil} />}
    </Pantalla>
  );
}
