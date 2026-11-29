import { router } from 'expo-router';
import { useEffect } from 'react';

import { PermisoUbicacionDenegado } from '@/components/permisos/PermisoUbicacionDenegado';
import { usePermisoUbicacion } from '@/hooks/usePermisoUbicacion';

export default function PermisoUbicacionScreen() {
  // El hook refresca el estado al volver de Ajustes (AppState 'active').
  const permiso = usePermisoUbicacion();

  // Si el permiso se concede (con "Volver a intentar" o desde Ajustes), vuelve a la ubicación.
  useEffect(() => {
    if (permiso.estado === 'concedido') router.replace('/ubicacion-reporte');
  }, [permiso.estado]);

  // Alternativa: escribir la dirección a mano (la pantalla de ubicación en modo manual).
  const escribirManualmente = () => {
    router.replace({ pathname: '/ubicacion-reporte', params: { modo: 'manual' } });
  };

  const volverAlReporte = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/nuevo-reporte');
  };

  return (
    <PermisoUbicacionDenegado
      permiso={permiso}
      alVolver={volverAlReporte}
      alEscribirManualmente={escribirManualmente}
    />
  );
}
