import { CameraView, type FlashMode } from 'expo-camera';
import { Image } from 'expo-image';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ControlesCamaraReporte,
  type ModoCapturaFoto,
  type ModoFlashCamara,
} from '@/components/camara/ControlesCamaraReporte';
import { MarcoEncuadreCamara } from '@/components/camara/MarcoEncuadreCamara';
import { ColoresCivora } from '@/constants/coloresCivora';
import { usePermisoCamara } from '@/hooks/usePermisoCamara';
import { actualizarFotoReporte } from '@/services/estadoFotoReporte';
import { elegirFotoDeGaleria, MENSAJE_ERROR_GALERIA } from '@/services/galeriaFotos';

export interface CamaraFotoReporteProps {
  alVolver?: () => void;
  alConfirmarFoto?: (fotoUrl: string) => void;
}

const SIGUIENTE_FLASH: Record<ModoFlashCamara, ModoFlashCamara> = {
  auto: 'encendido',
  encendido: 'apagado',
  apagado: 'auto',
};

// Nuestros modos de flash -> valores de la prop `flash` de CameraView.
const FLASH_EXPO: Record<ModoFlashCamara, FlashMode> = {
  auto: 'auto',
  encendido: 'on',
  apagado: 'off',
};

export function CamaraFotoReporte({ alVolver, alConfirmarFoto }: CamaraFotoReporteProps) {
  const insets = useSafeAreaInsets();
  const [modoFlash, setModoFlash] = useState<ModoFlashCamara>('auto');
  const [modoCaptura, setModoCaptura] = useState<ModoCapturaFoto>('camara');
  const [camaraFrontal, setCamaraFrontal] = useState(false);
  const [mostrarCuadricula, setMostrarCuadricula] = useState(true);
  const [fotoCapturada, setFotoCapturada] = useState<string | null>(null);
  const [capturando, setCapturando] = useState(false);
  const [errorCamara, setErrorCamara] = useState<string | null>(null);

  const camaraRef = useRef<CameraView>(null);
  const permiso = usePermisoCamara();
  // La cámara solo se monta mientras esta pantalla está en primer plano.
  const enFoco = useIsFocused();
  const yaSePidio = useRef(false);

  // 'sin-decidir': al entrar a esta pantalla se pide el permiso una sola vez.
  useEffect(() => {
    if (permiso.estado === 'sin-decidir' && !yaSePidio.current) {
      yaSePidio.current = true;
      void permiso.pedir();
    }
  }, [permiso]);

  // 'negado' o 'negado-definitivo': se va a la pantalla que explica cómo activarlo.
  useEffect(() => {
    if (permiso.estado === 'negado' || permiso.estado === 'negado-definitivo') {
      router.replace('/permiso-camara');
    }
  }, [permiso.estado]);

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

  const manejarCaptura = async () => {
    if (!camaraRef.current || capturando) return;
    setCapturando(true);
    setErrorCamara(null);
    try {
      const foto = await camaraRef.current.takePictureAsync({ quality: 0.7 });
      // Solo vista previa: la foto se guarda en el reporte al pulsar "Usar esta foto".
      setFotoCapturada(foto.uri);
    } catch {
      setErrorCamara('No se pudo tomar la foto. Inténtalo de nuevo.');
    } finally {
      setCapturando(false);
    }
  };

  // Pestaña GALERÍA: selector del sistema (no necesita permiso de cámara ni de fotos).
  const manejarElegirDeGaleria = async () => {
    setErrorCamara(null);
    try {
      const uri = await elegirFotoDeGaleria();
      // Igual que con la cámara: primero vista previa, luego "Usar esta foto".
      if (uri) setFotoCapturada(uri);
    } catch {
      setErrorCamara(MENSAJE_ERROR_GALERIA);
    }
  };

  const manejarConfirmacion = () => {
    if (!fotoCapturada) return;
    actualizarFotoReporte(fotoCapturada);
    alConfirmarFoto?.(fotoCapturada);
    manejarVolver();
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: ColoresCivora.cameraBg }}>
      <StatusBar style="light" />

      <View className="flex-1">
        {/* Encabezado oscuro elegante */}
        <View className="flex-row items-center justify-between px-4 pb-3 pt-2">
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={manejarVolver}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 active:bg-white/20">
              <SymbolView
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                size={20}
                tintColor={ColoresCivora.white}
              />
            </Pressable>
            <View>
              <Text className="text-lg font-bold text-white">Tomar fotografía</Text>
              <Text className="text-[11px] text-white/65">
                {fotoCapturada ? 'Vista previa lista' : 'Evidencia del reporte'}
              </Text>
            </View>
          </View>

          {!fotoCapturada && modoCaptura === 'camara' ? (
            <Pressable
              onPress={() => setMostrarCuadricula((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel="Mostrar u ocultar cuadrícula"
              hitSlop={8}
              className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1.5 ${
                mostrarCuadricula
                  ? 'border-civora-accent/60 bg-civora-accent/15'
                  : 'border-white/15 bg-white/10'
              }`}>
              <SymbolView
                name={{
                  ios: 'grid',
                  android: mostrarCuadricula ? 'grid_on' : 'grid_off',
                  web: mostrarCuadricula ? 'grid_on' : 'grid_off',
                }}
                size={15}
                tintColor={mostrarCuadricula ? ColoresCivora.accent : ColoresCivora.white}
              />
              <Text
                className={`text-xs font-semibold ${
                  mostrarCuadricula ? 'text-civora-accent' : 'text-white/80'
                }`}>
                Guía
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Área principal: Visor de cámara o Galería */}
        {modoCaptura === 'galeria' && !fotoCapturada ? (
          <View className="flex-1 px-4 pb-3">
            <View className="flex-1 items-center justify-center gap-4 rounded-3xl border border-white/15 bg-civora-cameraSurface px-8">
              <SymbolView
                name={{ ios: 'photo.on.rectangle', android: 'photo_library', web: 'photo_library' }}
                size={40}
                tintColor={ColoresCivora.accent}
              />
              <Text className="text-center text-sm font-semibold text-white/90">
                Elige una foto del problema desde tu galería
              </Text>
              <Pressable
                onPress={() => void manejarElegirDeGaleria()}
                accessibilityRole="button"
                className="rounded-2xl bg-civora-accent px-6 py-3.5 active:bg-civora-accentDark">
                <Text className="text-base font-semibold text-civora-text">Abrir galería</Text>
              </Pressable>
              {errorCamara ? (
                <Text className="text-center text-sm font-semibold text-white">{errorCamara}</Text>
              ) : null}
            </View>
          </View>
        ) : (
          <View className="flex-1 px-4 pb-3">
            <View className="relative flex-1 overflow-hidden rounded-3xl border border-white/15 bg-black">
              {fotoCapturada ? (
                <Image
                  source={{ uri: fotoCapturada }}
                  contentFit="cover"
                  transition={200}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : permiso.estado === 'concedido' && enFoco ? (
                <CameraView
                  ref={camaraRef}
                  style={{ width: '100%', height: '100%' }}
                  facing={camaraFrontal ? 'front' : 'back'}
                  flash={FLASH_EXPO[modoFlash]}
                  onMountError={() =>
                    setErrorCamara('No se pudo abrir la cámara. Cierra otras apps que la usen.')
                  }
                />
              ) : (
                // Mientras el sistema pregunta o se redirige: nunca una pantalla vacía.
                <View className="flex-1 items-center justify-center gap-3 px-8">
                  <ActivityIndicator color={ColoresCivora.white} />
                  <Text className="text-center text-sm text-white/80">
                    Esperando permiso para usar la cámara…
                  </Text>
                </View>
              )}

              {errorCamara && !fotoCapturada ? (
                <View className="absolute bottom-4 left-4 right-4 rounded-2xl bg-black/70 px-4 py-3">
                  <Text className="text-center text-sm font-semibold text-white">{errorCamara}</Text>
                </View>
              ) : null}

              <MarcoEncuadreCamara
                mostrarCuadricula={mostrarCuadricula}
                capturada={Boolean(fotoCapturada)}
              />

              {fotoCapturada ? (
                <View className="absolute left-4 top-4 flex-row items-center gap-1.5 rounded-full bg-civora-primary/95 px-3 py-1.5">
                  <SymbolView
                    name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                    size={14}
                    tintColor={ColoresCivora.accent}
                  />
                  <Text className="text-xs font-semibold text-white">Foto capturada</Text>
                </View>
              ) : null}
            </View>
          </View>
        )}

        {/* Panel inferior: Confirmación o Controles de cámara */}
        <View
          className="px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 18) }}>
          {fotoCapturada ? (
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => setFotoCapturada(null)}
                accessibilityRole="button"
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 py-4 active:bg-white/20">
                <SymbolView
                  name={{
                    ios: 'arrow.counterclockwise',
                    android: 'refresh',
                    web: 'refresh',
                  }}
                  size={18}
                  tintColor={ColoresCivora.white}
                />
                <Text className="text-base font-semibold text-white">Repetir</Text>
              </Pressable>

              <Pressable
                onPress={manejarConfirmacion}
                accessibilityRole="button"
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-civora-accent py-4 active:bg-civora-accentDark">
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={18}
                  tintColor={ColoresCivora.text}
                />
                <Text className="text-base font-semibold text-civora-text">
                  Usar esta foto
                </Text>
              </Pressable>
            </View>
          ) : (
            <ControlesCamaraReporte
              modoFlash={modoFlash}
              modoCaptura={modoCaptura}
              camaraFrontal={camaraFrontal}
              alCambiarFlash={() => setModoFlash((prev) => SIGUIENTE_FLASH[prev])}
              alCapturarFoto={() => void manejarCaptura()}
              alVoltearCamara={() => setCamaraFrontal((prev) => !prev)}
              alCambiarModoCaptura={setModoCaptura}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
