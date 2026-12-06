import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

/**
 * Tarjeta de relleno mientras cargan los reportes.
 * Tiene la misma forma que TarjetaResumenReporte (miniatura, etiqueta y dos líneas)
 * y un pulso suave de opacidad.
 */
export function EsqueletoTarjetaReporte() {
  const opacidad = useSharedValue(0.5);

  useEffect(() => {
    opacidad.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
  }, [opacidad]);

  const estiloPulso = useAnimatedStyle(() => ({ opacity: opacidad.value }));

  return (
    <Animated.View style={estiloPulso}>
      <View className="flex-row items-center gap-3.5 rounded-2xl border border-civora-border bg-civora-card p-3.5">
        <View className="rounded-xl bg-civora-surface" style={{ width: 84, height: 84 }} />

        <View className="flex-1 justify-center">
          <View className="h-5 w-20 rounded-full bg-civora-surface" />
          <View className="mt-2.5 h-4 w-3/4 rounded-md bg-civora-surface" />
          <View className="mt-2 h-3 w-1/2 rounded-md bg-civora-border" />
        </View>
      </View>
    </Animated.View>
  );
}
