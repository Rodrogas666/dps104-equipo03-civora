import { launchImageLibraryAsync } from 'expo-image-picker';

export const MENSAJE_ERROR_GALERIA = 'No se pudo abrir la galería. Inténtalo de nuevo.';

/**
 * Abre el selector de fotos del sistema y devuelve el uri de la foto elegida,
 * o null si el usuario cancela.
 *
 * No pide permisos: el selector del sistema (Android 13+ e iOS 14+) le deja al
 * usuario elegir una foto sin dar acceso a toda su galería. Es la alternativa
 * cuando la cámara está negada.
 */
export async function elegirFotoDeGaleria(): Promise<string | null> {
  const resultado = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
  if (resultado.canceled) return null;
  return resultado.assets[0]?.uri ?? null;
}
