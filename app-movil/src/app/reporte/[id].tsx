import { useLocalSearchParams } from 'expo-router';

import { DetalleReporte } from '@/components/reportes/detalle/DetalleReporte';
import { normalizarParametroId } from '@/types/rutas';

export default function DetalleReporteScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const idNormalizado = normalizarParametroId(id);

  return <DetalleReporte id={idNormalizado} />;
}
