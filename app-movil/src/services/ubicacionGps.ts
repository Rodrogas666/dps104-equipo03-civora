import {
  Accuracy,
  getCurrentPositionAsync,
  hasServicesEnabledAsync,
  type LocationGeocodedAddress,
  reverseGeocodeAsync,
} from 'expo-location';

import type { CoordenadasBorrador } from '@/services/estadoBorradorReporte';

/** Si el GPS no responde en este tiempo, se avisa y se ofrece escribir la dirección. */
const TIEMPO_MAXIMO_MS = 15000;

export interface UbicacionObtenida {
  coordenadas: CoordenadasBorrador;
  /** Dirección legible, o las coordenadas como texto si no se pudo traducir. */
  texto: string;
  /** true si no hubo dirección (sin internet o sin resultado): conviene editarla a mano. */
  sinDireccion: boolean;
}

/** Error con un mensaje en español listo para mostrar al usuario. */
export class ErrorUbicacion extends Error {}

function coordenadasComoTexto({ latitud, longitud }: CoordenadasBorrador): string {
  return `Lat ${latitud.toFixed(5)}, Lon ${longitud.toFixed(5)}`;
}

/** "Calle 5 #12, Colonia X" con las partes que existan. */
function formatearDireccion(dir: LocationGeocodedAddress): string {
  const calle = [dir.street, dir.streetNumber].filter(Boolean).join(' ') || dir.name;
  const zona = dir.district || dir.city || dir.subregion;
  return [calle, zona].filter(Boolean).join(', ');
}

function conTiempoMaximo<T>(promesa: Promise<T>): Promise<T> {
  return new Promise<T>((resolver, rechazar) => {
    const temporizador = setTimeout(
      () => rechazar(new ErrorUbicacion('El GPS tardó demasiado. Inténtalo de nuevo o escribe la dirección.')),
      TIEMPO_MAXIMO_MS
    );
    promesa.then(
      (valor) => {
        clearTimeout(temporizador);
        resolver(valor);
      },
      (error: unknown) => {
        clearTimeout(temporizador);
        rechazar(error);
      }
    );
  });
}

/**
 * Lee la posición actual (solo en primer plano; requiere el permiso concedido)
 * y la convierte en una dirección legible con reverseGeocodeAsync.
 */
export async function obtenerUbicacionActual(): Promise<UbicacionObtenida> {
  // GPS apagado: el permiso puede estar concedido pero el teléfono no da ubicación.
  if (!(await hasServicesEnabledAsync())) {
    throw new ErrorUbicacion('El GPS del teléfono está apagado. Actívalo o escribe la dirección.');
  }

  let coordenadas: CoordenadasBorrador;
  try {
    const posicion = await conTiempoMaximo(
      getCurrentPositionAsync({ accuracy: Accuracy.Balanced })
    );
    coordenadas = { latitud: posicion.coords.latitude, longitud: posicion.coords.longitude };
  } catch (error) {
    if (error instanceof ErrorUbicacion) throw error;
    throw new ErrorUbicacion('No pudimos obtener tu ubicación. Inténtalo de nuevo o escribe la dirección.');
  }

  // Traducir coordenadas a dirección necesita internet; si falla, se muestran las coordenadas.
  try {
    const [primera] = await reverseGeocodeAsync({
      latitude: coordenadas.latitud,
      longitude: coordenadas.longitud,
    });
    const texto = primera ? formatearDireccion(primera) : '';
    if (texto) return { coordenadas, texto, sinDireccion: false };
  } catch {
    // Sin internet o sin servicio de direcciones: seguimos con las coordenadas.
  }
  return { coordenadas, texto: coordenadasComoTexto(coordenadas), sinDireccion: true };
}
