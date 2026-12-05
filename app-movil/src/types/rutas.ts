import type { Href } from 'expo-router';

/**
 * Lista de rutas tipadas del mapa de navegación de Civora (rúbrica B1).
 *
 * Estructura:
 * - Stack raíz: acceso (`index`) -> pestañas (`(tabs)`) -> pantallas de flujo.
 * - Pestañas: Inicio (`inicio`), Reportar (`reportar` -> abre `/nuevo-reporte`), Mis reportes (`mis-reportes`).
 */
export const RUTAS_CIVORA = {
  acceso: '/',
  inicio: '/inicio',
  misReportes: '/mis-reportes',
  reportarPestana: '/reportar',
  nuevoReporte: '/nuevo-reporte',
  tomarFoto: '/tomar-foto',
  ubicacionReporte: '/ubicacion-reporte',
  reporteEnviado: '/reporte-enviado',
  detalleReporte: '/reporte/[id]',
  perfil: '/perfil',
  permisoCamara: '/permiso-camara',
  permisoUbicacion: '/permiso-ubicacion',
  errorEnvio: '/error-envio',
} as const;

/** Nombres de las pantallas registradas en el Stack raíz (`src/app/_layout.tsx`). */
export const PANTALLAS_STACK_RAIZ = {
  acceso: 'index',
  pestanas: '(tabs)',
  nuevoReporte: 'nuevo-reporte',
  tomarFoto: 'tomar-foto',
  ubicacionReporte: 'ubicacion-reporte',
  reporteEnviado: 'reporte-enviado',
  detalleReporte: 'reporte/[id]',
  perfil: 'perfil',
  permisoCamara: 'permiso-camara',
  permisoUbicacion: 'permiso-ubicacion',
  errorEnvio: 'error-envio',
} as const;

/** Nombres de las pantallas registradas en el navegador de pestañas (`src/app/(tabs)/_layout.tsx`). */
export const PANTALLAS_PESTANAS = {
  inicio: 'inicio',
  reportar: 'reportar',
  misReportes: 'mis-reportes',
} as const;

/** Parámetros tipados que recibe la ruta dinámica `/reporte/[id]`. */
export interface ParametrosDetalleReporte {
  id: string;
}

/** Mapa tipado de rutas y sus parámetros en la aplicación. */
export interface ListaRutasCivora {
  '/': undefined;
  '/inicio': undefined;
  '/mis-reportes': undefined;
  '/reportar': undefined;
  '/nuevo-reporte': undefined;
  '/tomar-foto': undefined;
  '/ubicacion-reporte': { modo?: 'manual' };
  '/reporte-enviado': undefined;
  '/reporte/[id]': ParametrosDetalleReporte;
  '/perfil': undefined;
  '/permiso-camara': undefined;
  '/permiso-ubicacion': undefined;
  '/error-envio': undefined;
}

export type RutaEstaticaCivora =
  | typeof RUTAS_CIVORA.acceso
  | typeof RUTAS_CIVORA.inicio
  | typeof RUTAS_CIVORA.misReportes
  | typeof RUTAS_CIVORA.nuevoReporte
  | typeof RUTAS_CIVORA.tomarFoto
  | typeof RUTAS_CIVORA.ubicacionReporte
  | typeof RUTAS_CIVORA.reporteEnviado
  | typeof RUTAS_CIVORA.perfil;

export type ObjetoRutaDetalleReporte = {
  pathname: typeof RUTAS_CIVORA.detalleReporte;
  params: ParametrosDetalleReporte;
};

/** Construye el destino tipado para navegar al detalle de un reporte con `router.push` o `router.replace`. */
export function rutaDetalleReporte(id: string): ObjetoRutaDetalleReporte & Href {
  return {
    pathname: RUTAS_CIVORA.detalleReporte,
    params: { id },
  };
}

/** Normaliza el parámetro `id` leído por `useLocalSearchParams` a un string limpio. */
export function normalizarParametroId(id: string | string[] | undefined): string {
  const valor = Array.isArray(id) ? id[0] : id;
  if (!valor || valor === 'undefined' || valor === 'null') {
    return '';
  }
  return valor.trim();
}
