import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ReportesProvider } from '@/context/ReportesContext';
import { SesionProvider } from '@/context/SesionContext';
import { PANTALLAS_STACK_RAIZ } from '@/types/rutas';

import '../../global.css';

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
