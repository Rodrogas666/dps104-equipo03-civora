import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { TarjetaMiReporte } from '@/components/reportes/lista/TarjetaMiReporte';
import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import type { ReporteVecinal } from '@/types/reportes';

interface ListaMisReportesProps {
  reportes: ReporteVecinal[];
  alSeleccionarReporte?: (reporte: ReporteVecinal) => void;
  alVerTodos?: () => void;
}

export function ListaMisReportes({
  reportes,
  alSeleccionarReporte,
  alVerTodos,
}: ListaMisReportesProps) {
  if (reportes.length === 0) {
    return (
      <View className="mt-6 items-center gap-4 rounded-2xl border border-civora-border bg-civora-card p-6">
        <View className="items-center">
          <Text className="text-base font-bold text-civora-text">
            {alVerTodos ? 'No hay reportes con este filtro' : 'No hay reportes para mostrar'}
          </Text>

          <Text className="mt-2 text-center text-sm text-civora-muted">
            {alVerTodos
              ? 'Prueba cambiando el filtro para ver tus demás reportes.'
              : 'Cuando tengas incidencias en esta categoría, aparecerán aquí.'}
          </Text>
        </View>

        {alVerTodos ? (
          <BotonPrincipal texto="Ver todos" variante="secundario" onPress={alVerTodos} />
        ) : null}
      </View>
    );
  }

  return (
    <View className="mt-4 gap-3.5">
      {reportes.map((reporte, index) => (
        <Animated.View
          key={reporte.id}
          entering={FadeInDown.duration(250).delay(Math.min(index, 8) * 40)}>
          <TarjetaMiReporte reporte={reporte} alPresionar={alSeleccionarReporte} />
        </Animated.View>
      ))}
    </View>
  );
}
