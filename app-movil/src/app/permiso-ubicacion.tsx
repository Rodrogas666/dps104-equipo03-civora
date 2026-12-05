import { router } from 'expo-router';
import { useEffect } from 'react';

import { PermisoUbicacionDenegado } from '@/components/permisos/PermisoUbicacionDenegado';
import { usePermisoUbicacion } from '@/hooks/usePermisoUbicacion';
import { type ListaRutasCivora, RUTAS_CIVORA } from '@/types/rutas';

export default function PermisoUbicacionScreen() {
  // El hook refresca el estado al volver de Ajustes (AppState 'active').
  const permiso = usePermisoUbicacion();

  // Si el permiso se concede (con "Volver a intentar" o desde Ajustes), vuelve a la ubicación.
  useEffect(() => {
    if (permiso.estado === 'concedido') router.replace(RUTAS_CIVORA.ubicacionReporte);
  }, [permiso.estado]);

  // Alternativa: escribir la dirección a mano (la pantalla de ubicación en modo manual).
  const escribirManualmente = () => {
    const params: ListaRutasCivora['/ubicacion-reporte'] = { modo: 'manual' };
    router.replace({ pathname: RUTAS_CIVORA.ubicacionReporte, params });
  };

  const volverAlReporte = () => {
    if (router.canGoBack()) router.back();
    else router.replace(RUTAS_CIVORA.nuevoReporte);
  };

  return (
    <PermisoUbicacionDenegado
      permiso={permiso}
      alVolver={volverAlReporte}
      alEscribirManualmente={escribirManualmente}
    />
  );
}
