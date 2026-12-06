import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  PestanaInferiorCivora,
  ReporteVecinal,
} from '@/types/reportes';
import { RUTAS_CIVORA } from '@/types/rutas';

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

const PESTANAS_WEB: { valor: PestanaInferiorCivora; etiqueta: string }[] = [
  { valor: 'inicio', etiqueta: 'Inicio' },
  { valor: 'reportar', etiqueta: 'Reportar' },
  { valor: 'mis_reportes', etiqueta: 'Mis reportes' },
];

interface ItemNavegacion {
  valor: PestanaInferiorCivora;
  etiqueta: string;
  icono: SymbolViewProps['name'];
}

const ITEMS_NAVEGACION: ItemNavegacion[] = [
  {
    valor: 'inicio',
    etiqueta: 'Inicio',
    icono: { ios: 'house', android: 'home', web: 'home' },
  },
  {
    valor: 'reportar',
    etiqueta: 'Reportar',
    icono: { ios: 'plus', android: 'add', web: 'add' },
  },
  {
    valor: 'mis_reportes',
    etiqueta: 'Mis reportes',
    icono: { ios: 'doc.text', android: 'description', web: 'description' },
  },
];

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
  const insets = useSafeAreaInsets();

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<CategoriaReporte | null>(
    null
  );
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<FiltroEstadoReporte>(() =>
    estadoInicialFiltroPorRol(rol)
  );
  const [rolAnterior, setRolAnterior] = useState<RolUsuario>(rol);
  const [pestanaActiva, setPestanaActiva] = useState<PestanaInferiorCivora>('inicio');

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

  const manejarCambioPestana = (pestana: PestanaInferiorCivora) => {
    setPestanaActiva(pestana);
    if (pestana === 'reportar') {
      if (alPresionarReportar) {
        alPresionarReportar();
      } else {
        router.push(RUTAS_CIVORA.nuevoReporte);
      }
      return;
    }
    if (pestana === 'mis_reportes') {
      router.push(RUTAS_CIVORA.misReportes);
      return;
    }
    router.replace(RUTAS_CIVORA.inicio);
  };

  return (
    <View className="flex-1 bg-civora-bg">
      {/* Barra superior para escritorio */}
      <View className="border-b border-civora-border bg-civora-card px-5 py-3.5 md:px-8">
        <View className="mx-auto w-full max-w-5xl flex-row items-center justify-between">
          <View>
            <Text
              role="heading"
              aria-level={1}
              className="text-2xl font-bold tracking-tight text-civora-text">
              Civora
            </Text>
            <View className="mt-0.5 flex-row items-center gap-1">
              <SymbolView
                name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
                size={14}
                tintColor={ColoresCivora.primary}
              />
              <Text className="text-xs font-semibold text-civora-primary">
                {nombreResidencial}
              </Text>
            </View>
          </View>

          <View className="hidden flex-row items-center gap-2 md:flex">
            {PESTANAS_WEB.map((pestana) => {
              const estaActiva = pestanaActiva === pestana.valor;
              return (
                <Pressable
                  key={pestana.valor}
                  onPress={() => manejarCambioPestana(pestana.valor)}
                  className={`cursor-pointer rounded-xl px-4 py-2 ${
                    estaActiva ? 'bg-civora-surface' : 'bg-transparent hover:bg-civora-bg'
                  }`}>
                  <Text
                    className={`text-sm font-semibold ${
                      estaActiva ? 'text-civora-primary' : 'text-civora-muted'
                    }`}>
                    {pestana.etiqueta}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={alPresionarPerfil}
            accessibilityRole="button"
            accessibilityLabel="Perfil de usuario"
            className="h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-civora-border bg-civora-bg hover:bg-civora-surface">
            <Text className="text-sm font-bold text-civora-text">{inicialUsuario}</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="mx-auto w-full max-w-5xl flex-grow px-5 py-6 md:px-8 md:py-8"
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
        {sinReportes ? (
          <EstadoSinReportes alReportarProblema={alPresionarReportar} />
        ) : (
          <>
            <BannerReportarProblema alReportarProblema={alPresionarReportar} />

            <Text className="mb-3 mt-7 text-xl font-bold text-civora-text">
              En la residencial
            </Text>

            <FiltrosReportesResidencial
              categoriaSeleccionada={categoriaSeleccionada}
              estadoSeleccionado={estadoSeleccionado}
              alSeleccionarCategoria={setCategoriaSeleccionada}
              alSeleccionarEstado={setEstadoSeleccionado}
            />

            <View className="mt-5 flex-row flex-wrap gap-4">
              {cargando && !recargando ? (
                <View
                  accessibilityLabel="Cargando reportes"
                  accessibilityRole="progressbar"
                  className="w-full flex-row flex-wrap gap-4">
                  {[0, 1, 2].map((indice) => (
                    <View key={indice} className="w-full md:w-[48.5%]">
                      <EsqueletoTarjetaReporte />
                    </View>
                  ))}
                </View>
              ) : error ? (
                <View className="w-full gap-3 rounded-2xl border border-civora-border bg-civora-card px-6 py-6">
                  <Text className="text-sm text-civora-text">{error}</Text>
                  {alReintentar ? (
                    <BotonPrincipal texto="Reintentar" onPress={alReintentar} />
                  ) : null}
                </View>
              ) : reportesFiltrados.length > 0 ? (
                reportesFiltrados.map((reporte, index) => (
                  <View key={reporte.id} className="w-full md:w-[48.5%]">
                    <Animated.View
                      entering={FadeInDown.duration(250).delay(Math.min(index, 8) * 40)}>
                      <TarjetaResumenReporte
                        reporte={reporte}
                        alPresionar={alSeleccionarReporte}
                      />
                    </Animated.View>
                  </View>
                ))
              ) : (
                <View className="w-full items-center gap-4 rounded-2xl border border-civora-border bg-civora-card px-6 py-10">
                  <View className="items-center">
                    <Text className="text-sm font-semibold text-civora-text">
                      No hay reportes con este filtro
                    </Text>
                    <Text className="mt-1 text-center text-xs text-civora-muted">
                      Prueba cambiando la categoría o el estado seleccionado.
                    </Text>
                  </View>
                  <View className="w-full max-w-xs">
                    <BotonPrincipal
                      texto="Ver todos"
                      variante="secundario"
                      onPress={() => {
                        setCategoriaSeleccionada(null);
                        setEstadoSeleccionado('todos');
                      }}
                    />
                  </View>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Navegación inferior en pantallas web estrechas */}
      <View
        className="flex-row items-center justify-around border-t border-civora-border/70 bg-civora-card px-4 pt-2.5 md:hidden"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        {ITEMS_NAVEGACION.map((item) => {
          const estaActiva = pestanaActiva === item.valor;
          return (
            <Pressable
              key={item.valor}
              accessibilityRole="tab"
              accessibilityState={{ selected: estaActiva }}
              onPress={() => manejarCambioPestana(item.valor)}
              className={`cursor-pointer items-center justify-center rounded-2xl px-5 py-2 ${
                estaActiva ? 'bg-civora-surface' : 'bg-transparent'
              }`}>
              <SymbolView
                name={item.icono}
                size={20}
                tintColor={estaActiva ? ColoresCivora.primary : ColoresCivora.muted}
              />
              <Text
                className={`mt-1 text-xs ${
                  estaActiva
                    ? 'font-semibold text-civora-primary'
                    : 'font-medium text-civora-muted'
                }`}>
                {item.etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
