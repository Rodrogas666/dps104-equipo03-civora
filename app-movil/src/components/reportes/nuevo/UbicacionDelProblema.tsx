import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapaIlustrativoResidencial } from '@/components/reportes/nuevo/MapaIlustrativoResidencial';
import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import { usePermisoUbicacion } from '@/hooks/usePermisoUbicacion';
import {
  actualizarUbicacionBorrador,
  type CoordenadasBorrador,
  obtenerCoordenadasBorrador,
  obtenerUbicacionBorrador,
} from '@/services/estadoBorradorReporte';
import { ErrorUbicacion, obtenerUbicacionActual } from '@/services/ubicacionGps';
import type { ListaRutasCivora } from '@/types/rutas';

export interface UbicacionDelProblemaProps {
  nombreResidencial?: string;
  alVolver?: () => void;
  alConfirmarUbicacion?: (ubicacion: string) => void;
}

export function UbicacionDelProblema({
  nombreResidencial = 'Residencial Las Palmas',
  alVolver,
  alConfirmarUbicacion,
}: UbicacionDelProblemaProps) {
  const insets = useSafeAreaInsets();
  // Parámetro de ruta: /ubicacion-reporte?modo=manual llega desde "Escribir manualmente".
  const { modo } = useLocalSearchParams<ListaRutasCivora['/ubicacion-reporte']>();
  const entroEnModoManual = modo === 'manual';

  const [direccion, setDireccion] = useState(() => obtenerUbicacionBorrador());
  const [coordenadas, setCoordenadas] = useState<CoordenadasBorrador | null>(() =>
    entroEnModoManual ? null : obtenerCoordenadasBorrador()
  );
  const [modoManual, setModoManual] = useState(entroEnModoManual);
  const [buscando, setBuscando] = useState(false);
  const [errorGps, setErrorGps] = useState<string | null>(null);

  const permiso = usePermisoUbicacion();
  const yaSePidio = useRef(false);
  const yaSeBusco = useRef(false);
  const montado = useRef(true);
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const buscarUbicacion = async () => {
    setBuscando(true);
    setErrorGps(null);
    try {
      const resultado = await obtenerUbicacionActual();
      if (!montado.current) return;
      setDireccion(resultado.texto);
      setCoordenadas(resultado.coordenadas);
      // Sin dirección (solo coordenadas): se deja editar el texto a mano.
      if (resultado.sinDireccion) setModoManual(true);
    } catch (error) {
      if (!montado.current) return;
      setErrorGps(
        error instanceof ErrorUbicacion
          ? error.message
          : 'No pudimos obtener tu ubicación. Escribe la dirección.'
      );
    } finally {
      if (montado.current) setBuscando(false);
    }
  };

  // 'sin-decidir': al entrar a esta pantalla se pide el permiso una sola vez (primer plano).
  useEffect(() => {
    if (entroEnModoManual) return;
    if (permiso.estado === 'sin-decidir' && !yaSePidio.current) {
      yaSePidio.current = true;
      void permiso.pedir();
    }
  }, [permiso, entroEnModoManual]);

  // 'concedido': se busca la ubicación automáticamente una vez.
  // 'negado' / 'negado-definitivo': pantalla que explica cómo activarlo (y ofrece escribirla).
  useEffect(() => {
    if (entroEnModoManual) return;
    if (permiso.estado === 'concedido' && !yaSeBusco.current) {
      yaSeBusco.current = true;
      void buscarUbicacion();
    } else if (permiso.estado === 'negado' || permiso.estado === 'negado-definitivo') {
      router.replace('/permiso-ubicacion');
    }
  }, [permiso.estado, entroEnModoManual]);

  const manejarVolver = () => {
    if (alVolver) {
      alVolver();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/nuevo-reporte');
    }
  };

  const manejarActualizarUbicacion = () => {
    if (permiso.estado === 'concedido') void buscarUbicacion();
    else if (permiso.estado === 'sin-decidir') void permiso.pedir();
    else router.replace('/permiso-ubicacion');
  };

  // Una zona del mapa ilustrativo es otro lugar: se descartan las coordenadas del GPS.
  const manejarSeleccionMapa = (zona: string) => {
    setDireccion(zona);
    setCoordenadas(null);
    setErrorGps(null);
  };

  const manejarConfirmar = () => {
    const texto = direccion.trim();
    if (!texto) return;
    actualizarUbicacionBorrador(texto, coordenadas);
    alConfirmarUbicacion?.(texto);
    manejarVolver();
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: ColoresCivora.background }}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className="flex-1">
          {/* Encabezado */}
          <View className="flex-row items-center gap-2 px-4 pb-2 pt-3">
            <Pressable
              onPress={manejarVolver}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              className="h-10 w-10 items-center justify-center rounded-full active:bg-civora-surface">
              <SymbolView
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                size={22}
                tintColor={ColoresCivora.text}
              />
            </Pressable>
            <Text className="text-xl font-bold text-civora-text">Ubicación del problema</Text>
          </View>

          <ScrollView
            className="flex-1"
            contentContainerClassName="flex-grow px-6 pb-8 pt-3"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Text
              role="heading"
              aria-level={1}
              className="text-[26px] font-bold tracking-tight text-civora-text">
              ¿Dónde está el problema?
            </Text>
            <Text className="mt-1 text-sm text-civora-muted">
              {modoManual
                ? 'Escribe la dirección del problema.'
                : 'Confirma la dirección del problema.'}
            </Text>

            <View className="mt-5">
              <MapaIlustrativoResidencial
                direccionActual={direccion}
                alSeleccionarDireccion={manejarSeleccionMapa}
              />
            </View>

            <Pressable
              onPress={manejarActualizarUbicacion}
              disabled={buscando}
              accessibilityRole="button"
              className="mt-4 flex-row items-center justify-center gap-2 rounded-2xl border border-civora-border bg-civora-card py-3.5 active:bg-civora-surface">
              <SymbolView
                name={{ ios: 'scope', android: 'my_location', web: 'my_location' }}
                size={18}
                tintColor={ColoresCivora.primary}
              />
              <Text className="text-sm font-semibold text-civora-primary">
                {buscando ? 'Buscando tu ubicación...' : 'Usar mi ubicación actual'}
              </Text>
            </Pressable>

            {/* GPS apagado, tiempo agotado u otro error: mensaje y opción de escribirla. */}
            {errorGps ? (
              <View className="mt-4 gap-2 rounded-2xl border border-civora-border bg-civora-surface p-4">
                <Text className="text-sm font-semibold text-civora-text">{errorGps}</Text>
                {!modoManual ? (
                  <Pressable
                    onPress={() => setModoManual(true)}
                    accessibilityRole="button"
                    className="self-start active:opacity-75">
                    <Text className="text-sm font-semibold text-civora-primary">
                      Escribir la dirección
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            <View className="mt-4 flex-row items-center gap-3 rounded-2xl border border-civora-border bg-civora-card p-4">
              <SymbolView
                name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
                size={20}
                tintColor={ColoresCivora.primary}
              />
              <View className="flex-1">
                {modoManual ? (
                  <TextInput
                    value={direccion}
                    onChangeText={setDireccion}
                    placeholder="Ej.: Pasaje 5, Polígono C"
                    placeholderTextColor={ColoresCivora.placeholder}
                    accessibilityLabel="Dirección del problema"
                    className="text-sm font-bold text-civora-text outline-none"
                  />
                ) : (
                  <Text className="text-sm font-bold text-civora-text">
                    {direccion || (buscando ? 'Buscando tu ubicación…' : 'Sin ubicación todavía')}
                  </Text>
                )}
                <Text className="mt-0.5 text-xs text-civora-muted">
                  {coordenadas ? 'Ubicación detectada por GPS' : nombreResidencial}
                </Text>
              </View>
              {!modoManual ? (
                <Pressable
                  onPress={() => setModoManual(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Escribir la dirección"
                  className="active:opacity-75">
                  <Text className="text-xs font-semibold text-civora-primary">Editar</Text>
                </Pressable>
              ) : null}
            </View>

            <Text className="mt-3 text-xs text-civora-muted">
              Solo se comparte la ubicación del problema.
            </Text>
          </ScrollView>

          <View
            className="border-t border-civora-border/60 bg-civora-card px-6 pt-4"
            style={{ paddingBottom: Math.max(insets.bottom, 20) }}>
            <BotonPrincipal
              texto="Confirmar ubicación"
              disabled={buscando || !direccion.trim()}
              onPress={manejarConfirmar}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
