import { useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect } from 'react';
import { AppState, Linking } from 'react-native';

import type { PermisoNativo } from '@/types/permisos';
import { traducirEstadoPermiso } from '@/utils/traducirEstadoPermiso';

/**
 * Permiso de cámara para la foto del reporte.
 *
 * Al montarse solo CONSULTA el estado (no muestra ningún diálogo), así la app
 * no pide permisos al abrirse: el diálogo aparece cuando la pantalla de la
 * cámara llama a pedir().
 */
export function usePermisoCamara(): PermisoNativo {
  const [respuesta, solicitarPermiso, consultarPermiso] = useCameraPermissions();

  // Si el usuario fue a Ajustes y vuelve a la app, se actualiza el estado.
  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estadoApp) => {
      if (estadoApp === 'active') void consultarPermiso();
    });
    return () => suscripcion.remove();
  }, [consultarPermiso]);

  // Muestra el diálogo del sistema. En 'negado-definitivo' el sistema ya no lo
  // muestra; en ese caso hay que usar abrirAjustes().
  const pedir = useCallback(async () => {
    await solicitarPermiso();
  }, [solicitarPermiso]);

  // Abre los ajustes de Civora en el teléfono para activar el permiso a mano.
  const abrirAjustes = useCallback(() => {
    Linking.openSettings().catch(() => {
      // En web no existe una pantalla de ajustes: no hacemos nada.
    });
  }, []);

  return { estado: traducirEstadoPermiso(respuesta), pedir, abrirAjustes };
}
