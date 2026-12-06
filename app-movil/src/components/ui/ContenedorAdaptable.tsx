import type { ReactNode } from 'react';
import { View } from 'react-native';

interface ContenedorAdaptableProps {
  children: ReactNode;
}

/**
 * Limita el ancho del contenido y lo centra en pantallas grandes.
 * En teléfono ocupa todo el ancho, así que se ve igual que sin el contenedor.
 */
export function ContenedorAdaptable({ children }: ContenedorAdaptableProps) {
  return <View className="mx-auto w-full max-w-3xl flex-1">{children}</View>;
}
