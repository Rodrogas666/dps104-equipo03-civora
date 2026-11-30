import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { EtiquetaEstadoReporte } from '@/components/reportes/EtiquetaEstadoReporte';
import { ColoresCivora } from '@/constants/coloresCivora';
import type { ReporteVecinal } from '@/types/reportes';
import { rutaDetalleReporte } from '@/types/rutas';

interface TarjetaMiReporteProps {
  reporte: ReporteVecinal;
  alPresionar?: (reporte: ReporteVecinal) => void;
}

export function TarjetaMiReporte({ reporte, alPresionar }: TarjetaMiReporteProps) {
  // Si la foto no carga (URL rota o inaccesible), se muestra el ícono en vez de un recuadro vacío.
  const [urlFallida, setUrlFallida] = useState<string | null>(null);
  const mostrarFoto = Boolean(reporte.imagenUrl) && reporte.imagenUrl !== urlFallida;

  const manejarPresionar = () => {
    if (alPresionar) {
      alPresionar(reporte);
      return;
    }
    router.push(rutaDetalleReporte(reporte.id));
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver seguimiento de ${reporte.titulo}`}
      onPress={manejarPresionar}
      className="overflow-hidden rounded-2xl border border-civora-border bg-civora-card active:opacity-80">
      <View className="flex-row gap-3 p-3">
        {mostrarFoto ? (
          <Image
            source={{ uri: reporte.imagenUrl }}
            contentFit="cover"
            transition={200}
            onError={() => setUrlFallida(reporte.imagenUrl)}
            style={{ width: 100, height: 110, borderRadius: 12 }}
          />
        ) : (
          <View
            className="items-center justify-center bg-civora-surface"
            style={{ width: 100, height: 110, borderRadius: 12 }}>
            <SymbolView
              name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }}
              size={28}
              tintColor={ColoresCivora.primary}
            />
          </View>
        )}

        <View className="flex-1 justify-center gap-1">
          <EtiquetaEstadoReporte estado={reporte.estado} />

          <Text className="text-sm font-bold text-civora-text">
            {reporte.codigo}
          </Text>

          <Text
            className="text-base font-bold text-civora-text"
            numberOfLines={1}
          >
            {reporte.titulo}
          </Text>

          <Text
            className="text-xs text-civora-muted"
            numberOfLines={1}
          >
            {reporte.ubicacion}
          </Text>

          <Text className="text-xs text-civora-muted">
            {reporte.fechaHora}
          </Text>
        </View>
      </View>

      {reporte.descripcion ? (
        <View className="px-3 pb-3">
          <Text className="text-sm text-civora-muted" numberOfLines={2}>
            {reporte.descripcion}
          </Text>
        </View>
      ) : null}

      <View className="px-3 pb-3">
        <Text className="text-sm font-semibold text-civora-primary">Ver seguimiento ›</Text>
      </View>

      {reporte.nota ? (
        <View className="border-t border-civora-border bg-civora-surface px-3 py-2">
          <Text className="text-xs font-semibold text-civora-text">
            Nota de seguimiento
          </Text>
          <Text className="mt-1 text-xs text-civora-muted">
            {reporte.nota}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}