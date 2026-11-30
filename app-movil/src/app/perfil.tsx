import { router } from 'expo-router';

import { PerfilUsuario } from '@/components/perfil/PerfilUsuario';
import { useSesion } from '@/context/SesionContext';
import { RUTAS_CIVORA } from '@/types/rutas';

export default function PerfilScreen() {
  const { cerrarSesion } = useSesion();

  const manejarVolver = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(RUTAS_CIVORA.inicio);
    }
  };

  const manejarCerrarSesion = () => {
    cerrarSesion();
    router.replace(RUTAS_CIVORA.acceso);
  };

  return (
    <PerfilUsuario
      alVolver={manejarVolver}
      alCerrarSesion={manejarCerrarSesion}
    />
  );
}
