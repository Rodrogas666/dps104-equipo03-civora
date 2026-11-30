import { useForegroundPermissions } from 'expo-location';
import { useCallback, useEffect } from 'react';
import { AppState, Linking } from 'react-native';

import type { PermisoNativo } from '@/types/permisos';
import { traducirEstadoPermiso } from '@/utils/traducirEstadoPermiso';

/**
 * Permiso de ubicación "mientras se usa la app" (primer plano), para marcar
 * dónde está el problema. Nunca se pide ubicación en segundo plano.
 *
 * Al montarse solo CONSULTA el estado (no muestra ningún diálogo); el diálogo
 * aparece cuando la pantalla de ubicación llama a pedir().
 */
export function usePermisoUbicacion(): PermisoNativo {
  const [respuesta, solicitarPermiso, consultarPermiso] = useForegroundPermissions();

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
