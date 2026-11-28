import type { EstadoPermiso } from '@/types/permisos';

/** Lo mínimo que necesitamos de la respuesta de permisos de Expo (cámara o ubicación). */
export interface RespuestaPermisoExpo {
  granted: boolean;
  status: 'granted' | 'undetermined' | 'denied';
  canAskAgain: boolean;
}

/**
 * Traduce la respuesta de Expo a nuestros 4 estados:
 *
 * - 'concedido': el usuario dio permiso; la función se puede usar.
 * - 'sin-decidir': todavía no se le ha preguntado. Al llamar a pedir() el
 *   sistema muestra su diálogo. También es el estado mientras Expo consulta.
 * - 'negado': dijo que no, pero se puede volver a preguntar (canAskAgain).
 * - 'negado-definitivo': dijo que no y el sistema ya no muestra el diálogo
 *   (por ejemplo, "No volver a preguntar"). Solo se arregla desde Ajustes.
 */
export function traducirEstadoPermiso(respuesta: RespuestaPermisoExpo | null): EstadoPermiso {
  // null = Expo aún está consultando el permiso: lo tratamos como "sin decidir".
  if (!respuesta) return 'sin-decidir';
  if (respuesta.granted) return 'concedido';
  if (respuesta.status === 'undetermined') return 'sin-decidir';
  return respuesta.canAskAgain ? 'negado' : 'negado-definitivo';
}
