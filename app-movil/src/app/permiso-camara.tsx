import { router } from 'expo-router';
import { useEffect } from 'react';

import { PermisoCamaraDenegado } from '@/components/permisos/PermisoCamaraDenegado';
import { usePermisoCamara } from '@/hooks/usePermisoCamara';

export default function PermisoCamaraScreen() {
  // El hook refresca el estado al volver de Ajustes (AppState 'active').
  const permiso = usePermisoCamara();

  // Si el permiso se concede (con "Volver a intentar" o desde Ajustes), vuelve a la cámara.
  useEffect(() => {
    if (permiso.estado === 'concedido') router.replace('/tomar-foto');
  }, [permiso.estado]);

  // Alternativa: volver a Nuevo reporte, donde se puede "Elegir de galería".
  const volverAlReporte = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/nuevo-reporte');
  };

  return (
    <PermisoCamaraDenegado
      permiso={permiso}
      alVolver={volverAlReporte}
      alVolverAlReporte={volverAlReporte}
    />
  );
}
