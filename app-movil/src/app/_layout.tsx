import { type ErrorBoundaryProps, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import { ReportesProvider } from '@/context/ReportesContext';
import { SesionProvider } from '@/context/SesionContext';
import { PANTALLAS_STACK_RAIZ } from '@/types/rutas';

import '../../global.css';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <SafeAreaView
        edges={['top', 'bottom', 'left', 'right']}
        style={{ flex: 1, backgroundColor: ColoresCivora.background }}>
        <StatusBar style="dark" />
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-full max-w-md items-center rounded-3xl border border-civora-border bg-civora-card p-6">
            <View className="h-16 w-16 items-center justify-center rounded-2xl bg-civora-surface">
              <SymbolView
                name={{
                  ios: 'exclamationmark.triangle',
                  android: 'warning',
                  web: 'warning',
                }}
                size={30}
                tintColor={ColoresCivora.primary}
              />
            </View>

            <Text
              role="heading"
              aria-level={1}
              className="mt-5 text-center text-2xl font-bold tracking-tight text-civora-text">
              Algo salió mal
            </Text>

            <Text className="mt-2 text-center text-sm leading-5 text-civora-muted">
              Ocurrió un problema inesperado al mostrar esta pantalla. Puedes volver a intentarlo
              en este momento.
            </Text>

            <View className="mt-6 w-full">
              <BotonPrincipal texto="Volver a intentar" onPress={() => void retry()} />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SesionProvider>
        <ReportesProvider>
          <StatusBar style="dark" />
          {/* Pila raíz: acceso -> pestañas -> pantallas de flujo (reportar, cámara, detalle, perfil, permisos) */}
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.acceso} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.pestanas} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.nuevoReporte} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.tomarFoto} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.ubicacionReporte} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.reporteEnviado} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.detalleReporte} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.perfil} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.permisoCamara} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.permisoUbicacion} />
            <Stack.Screen name={PANTALLAS_STACK_RAIZ.errorEnvio} />
          </Stack>
        </ReportesProvider>
      </SesionProvider>
    </SafeAreaProvider>
  );
}
