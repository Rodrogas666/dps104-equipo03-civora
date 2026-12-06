import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EtiquetaEstadoReporte } from '@/components/reportes/EtiquetaEstadoReporte';
import { PanelDirectiva } from '@/components/reportes/detalle/PanelDirectiva';
import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ContenedorAdaptable } from '@/components/ui/ContenedorAdaptable';
import { ColoresCivora } from '@/constants/coloresCivora';
import { useReportes } from '@/context/ReportesContext';
import { useSesion } from '@/context/SesionContext';
import { obtenerReporte } from '@/services/reportesService';
import type { ReporteVecinal } from '@/types/reportes';
import { RUTAS_CIVORA } from '@/types/rutas';

export interface DetalleReporteProps {
  id: string;
  alVolver?: () => void;
}

export function DetalleReporte({ id, alVolver }: DetalleReporteProps) {
  const { reportes, cargando, cambiarEstado } = useReportes();
  const { rol } = useSesion();
  const reporteEnContexto = reportes.find((r) => r.id === id);

  const [consultaServicio, setConsultaServicio] = useState<{
    idConsultado: string;
    reporte: ReporteVecinal | null;
  } | null>(null);

  useEffect(() => {
    if (!id || reporteEnContexto) {
      return;
    }

    let cancelado = false;

    void obtenerReporte(id)
      .then((encontrado) => {
        if (!cancelado) {
          setConsultaServicio({ idConsultado: id, reporte: encontrado });
        }
      })
      .catch(() => {
        if (!cancelado) {
          setConsultaServicio({ idConsultado: id, reporte: null });
        }
      });

    return () => {
      cancelado = true;
    };
  }, [id, reporteEnContexto]);

  const reporteServicio =
    consultaServicio?.idConsultado === id ? consultaServicio.reporte : null;
  const buscandoEnServicio =
    Boolean(id) && !reporteEnContexto && consultaServicio?.idConsultado !== id;

  const reporte = reporteEnContexto ?? reporteServicio;

  // Si la foto no carga (URL rota o inaccesible), se muestra el ícono en vez de un recuadro vacío.
  const [urlFallida, setUrlFallida] = useState<string | null>(null);
  const mostrarFoto = Boolean(reporte?.imagenUrl) && reporte?.imagenUrl !== urlFallida;
  const estaCargando = (cargando || buscandoEnServicio) && !reporte;

  const volver = () => {
    if (alVolver) {
      alVolver();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(RUTAS_CIVORA.inicio);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: ColoresCivora.background }}>
      <ContenedorAdaptable>
        <View className="flex-row items-center gap-2 px-4 pb-2 pt-3">
          <Pressable
            onPress={volver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            className="h-10 w-10 items-center justify-center rounded-full active:bg-civora-surface">
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={22}
              tintColor={ColoresCivora.text}
            />
          </Pressable>
          <Text className="text-xl font-bold text-civora-text">Detalle del reporte</Text>
        </View>

        {estaCargando ? (
          <View className="items-center py-10">
            <ActivityIndicator color={ColoresCivora.primary} />
            <Text className="mt-3 text-xs text-civora-muted">Cargando detalle del reporte…</Text>
          </View>
        ) : !reporte ? (
          <View className="mx-6 mt-6 gap-3 rounded-2xl border border-civora-border bg-civora-card p-5">
            <Text className="text-base font-bold text-civora-text">Reporte no encontrado</Text>
            <Text className="text-sm leading-5 text-civora-muted">
              {id
                ? `No encontramos ningún reporte con el identificador "${id}". Puede que haya sido eliminado o que el enlace no sea válido.`
                : 'No se recibió un identificador de reporte válido.'}
            </Text>
            <BotonPrincipal
              texto="Volver a la lista"
              onPress={() => router.replace(RUTAS_CIVORA.inicio)}
            />
          </View>
        ) : (
          <ScrollView
            contentContainerClassName="gap-4 px-6 pb-8 pt-2"
            showsVerticalScrollIndicator={false}>
            {rol === 'directiva' ? (
              <PanelDirectiva
                reporte={reporte}
                alCambiarEstado={(estado, nota) => cambiarEstado(reporte.id, estado, nota)}
              />
            ) : null}

            <View className="overflow-hidden rounded-2xl bg-civora-surface">
              {mostrarFoto ? (
                <Image
                  source={{ uri: reporte.imagenUrl }}
                  contentFit="cover"
                  transition={200}
                  onError={() => setUrlFallida(reporte.imagenUrl)}
                  style={{ width: '100%', height: 200 }}
                />
              ) : (
                <View className="items-center justify-center" style={{ width: '100%', height: 200 }}>
                  <SymbolView
                    name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }}
                    size={28}
                    tintColor={ColoresCivora.primary}
                  />
                </View>
              )}
            </View>

            <View className="flex-row items-center justify-between">
              <EtiquetaEstadoReporte estado={reporte.estado} />
              <Text className="text-xs font-semibold text-civora-muted">{reporte.codigo}</Text>
            </View>

            <View>
              <Text className="text-2xl font-bold text-civora-text">{reporte.titulo}</Text>
              <Text className="mt-1 text-sm text-civora-muted">{reporte.ubicacion}</Text>
              <Text className="mt-0.5 text-xs text-civora-muted">{reporte.fechaHora}</Text>
            </View>

            {reporte.descripcion ? (
              <View>
                <Text className="mb-1 text-sm font-semibold text-civora-text">Descripción</Text>
                <Text className="text-sm leading-5 text-civora-text">{reporte.descripcion}</Text>
              </View>
            ) : null}

            {reporte.estado === 'pendiente' || reporte.estado === 'en_proceso' ? (
              <View
                accessibilityRole="text"
                className="flex-row items-start gap-3 rounded-2xl border border-civora-border bg-civora-surface p-4">
                <SymbolView
                  name={{ ios: 'info.circle', android: 'info', web: 'info' }}
                  size={20}
                  tintColor={ColoresCivora.primary}
                />
                <Text className="flex-1 text-sm leading-5 text-civora-text">
                  La directiva ya lo registró y está en gestión con la alcaldía.
                </Text>
              </View>
            ) : null}

            {reporte.nota ? (
              <View className="rounded-2xl border border-civora-border bg-civora-card p-4">
                <Text className="mb-1 text-sm font-semibold text-civora-text">
                  Nota de la directiva
                </Text>
                <Text className="text-sm leading-5 text-civora-text">{reporte.nota}</Text>
              </View>
            ) : null}

            <BotonPrincipal
              texto="Volver a la lista"
              variante="secundario"
              onPress={() => router.replace(RUTAS_CIVORA.inicio)}
            />
          </ScrollView>
        )}
      </ContenedorAdaptable>
    </SafeAreaView>
  );
}
