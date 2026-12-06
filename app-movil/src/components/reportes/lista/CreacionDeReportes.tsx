import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BannerReportarProblema } from '@/components/reportes/lista/BannerReportarProblema';
import { EstadoSinReportes } from '@/components/reportes/lista/EstadoSinReportes';
import { EsqueletoTarjetaReporte } from '@/components/reportes/lista/EsqueletoTarjetaReporte';
import {
  estadoInicialFiltroPorRol,
  FiltrosReportesResidencial,
} from '@/components/reportes/lista/FiltrosReportesResidencial';
import { TarjetaResumenReporte } from '@/components/reportes/lista/TarjetaResumenReporte';
import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import type { RolUsuario } from '@/types/autenticacion';
import type {
  CategoriaReporte,
  FiltroEstadoReporte,
  ReporteVecinal,
} from '@/types/reportes';

export interface CreacionDeReportesProps {
  nombreResidencial?: string;
  inicialUsuario?: string;
  rol?: RolUsuario;
  reportes?: ReporteVecinal[];
  cargando?: boolean;
  recargando?: boolean;
  error?: string | null;
  alRecargar?: () => void;
  alReintentar?: () => void;
  alPresionarReportar?: () => void;
  alSeleccionarReporte?: (reporte: ReporteVecinal) => void;
  alPresionarPerfil?: () => void;
}

export function CreacionDeReportes({
  nombreResidencial = 'Residencial Las Palmas',
  inicialUsuario = 'V',
  rol = 'vecino',
  reportes = [],
  cargando = false,
  recargando = false,
  error = null,
  alRecargar,
  alReintentar,
  alPresionarReportar,
  alSeleccionarReporte,
  alPresionarPerfil,
}: CreacionDeReportesProps) {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<CategoriaReporte | null>(
    null
  );
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<FiltroEstadoReporte>(() =>
    estadoInicialFiltroPorRol(rol)
  );
  const [rolAnterior, setRolAnterior] = useState<RolUsuario>(rol);

  if (rolAnterior !== rol) {
    setRolAnterior(rol);
    setEstadoSeleccionado(estadoInicialFiltroPorRol(rol));
  }

  const reportesFiltrados = useMemo(() => {
    return reportes.filter((reporte) => {
      const coincideCategoria =
        !categoriaSeleccionada || reporte.categoria === categoriaSeleccionada;
      const coincideEstado =
        estadoSeleccionado === 'todos' || reporte.estado === estadoSeleccionado;
      return coincideCategoria && coincideEstado;
    });
  }, [reportes, categoriaSeleccionada, estadoSeleccionado]);

  const sinReportes = !cargando && !recargando && !error && reportes.length === 0;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: ColoresCivora.background }}>
      <View className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-5 pb-6 pt-3"
          showsVerticalScrollIndicator={false}
          refreshControl={
            alRecargar ? (
              <RefreshControl
                refreshing={recargando}
                onRefresh={alRecargar}
                tintColor={ColoresCivora.primary}
                colors={[ColoresCivora.primary]}
              />
            ) : undefined
          }>
          <View className="flex-row items-center justify-between">
            <Text
              role="heading"
              aria-level={1}
              className="text-[28px] font-bold tracking-tight text-civora-text">
              Civora
            </Text>

            <Pressable
              onPress={alPresionarPerfil}
              accessibilityRole="button"
              accessibilityLabel="Perfil de usuario"
              className="h-11 w-11 items-center justify-center rounded-full border border-civora-border bg-civora-card active:opacity-80">
              <Text className="text-sm font-bold text-civora-text">{inicialUsuario}</Text>
            </Pressable>
          </View>

          <View className="mt-3 flex-row items-center gap-1.5">
            <SymbolView
              name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
              size={16}
              tintColor={ColoresCivora.primary}
            />
            <Text className="text-sm font-semibold text-civora-primary">
              {nombreResidencial}
            </Text>
          </View>

          {sinReportes ? (
            <EstadoSinReportes alReportarProblema={alPresionarReportar} />
          ) : (
            <>
              <View className="mt-4">
                <BannerReportarProblema alReportarProblema={alPresionarReportar} />
              </View>

              <Text className="mb-3 mt-6 text-xl font-bold text-civora-text">
                En la residencial
              </Text>

              <FiltrosReportesResidencial
                categoriaSeleccionada={categoriaSeleccionada}
                estadoSeleccionado={estadoSeleccionado}
                alSeleccionarCategoria={setCategoriaSeleccionada}
                alSeleccionarEstado={setEstadoSeleccionado}
              />

              <View className="mt-4 gap-3.5">
                {cargando && !recargando ? (
                  <View
                    accessibilityLabel="Cargando reportes"
                    accessibilityRole="progressbar"
                    className="gap-3.5">
                    <EsqueletoTarjetaReporte />
                    <EsqueletoTarjetaReporte />
                    <EsqueletoTarjetaReporte />
                  </View>
                ) : error ? (
                  <View className="gap-3 rounded-2xl border border-civora-border bg-civora-card px-6 py-6">
                    <Text className="text-sm text-civora-text">{error}</Text>
                    {alReintentar ? (
                      <BotonPrincipal texto="Reintentar" onPress={alReintentar} />
                    ) : null}
                  </View>
                ) : reportesFiltrados.length > 0 ? (
                  reportesFiltrados.map((reporte, index) => (
                    <Animated.View
                      key={reporte.id}
                      entering={FadeInDown.duration(250).delay(Math.min(index, 8) * 40)}>
                      <TarjetaResumenReporte reporte={reporte} alPresionar={alSeleccionarReporte} />
                    </Animated.View>
                  ))
                ) : (
                  <View className="items-center gap-4 rounded-2xl border border-civora-border bg-civora-card px-6 py-8">
                    <View className="items-center">
                      <Text className="text-sm font-semibold text-civora-text">
                        No hay reportes con este filtro
                      </Text>
                      <Text className="mt-1 text-center text-xs text-civora-muted">
                        Prueba cambiando la categoría o el estado seleccionado.
                      </Text>
                    </View>
                    <BotonPrincipal
                      texto="Ver todos"
                      variante="secundario"
                      onPress={() => {
                        setCategoriaSeleccionada(null);
                        setEstadoSeleccionado('todos');
                      }}
                    />
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
