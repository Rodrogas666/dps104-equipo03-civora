
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import type { PermisoNativo } from '@/types/permisos';

// Esta interfaz define las propiedades (props) que puede recibir el componente.
// El signo ? indica que cada propiedad es opcional.
export interface PermisoCamaraDenegadoProps {
  permiso?: PermisoNativo;
  alVolver?: () => void;
  alVolverAlReporte?: () => void;
  alAbrirAjustes?: () => void;
}

// Arreglo con los pasos que se muestran al usuario para habilitar la cámara.
const PASOS_PERMISO_CAMARA = [
  '1. Abre los ajustes de tu dispositivo.',
  '2. Busca la aplicación Cívora.',
  '3. Activa el permiso para utilizar la cámara.',
];

// Componente principal de la pantalla de permiso de cámara denegado.
// Recibe las funciones y el estado del permiso mediante props.
export function PermisoCamaraDenegado({
  permiso,
  alVolver,
  alVolverAlReporte,
  alAbrirAjustes,
}: PermisoCamaraDenegadoProps) {

  // Obtiene los espacios seguros del dispositivo.
  const insets = useSafeAreaInsets();

  // Estado local para saber si se está solicitando nuevamente el permiso.
  // Inicialmente es false porque no se está realizando ninguna solicitud.
  const [solicitando, setSolicitando] = useState(false);

  // Obtiene el estado del permiso.
  // Si todavía no se recibe permiso, utiliza 'negado' como valor por defecto.
  const estado = permiso?.estado ?? 'negado';

  // Comprueba si el permiso fue rechazado definitivamente.
  const permisoDenegadoDefinitivamente =
    estado === 'negado-definitivo';

  // El contenido de la pantalla cambia dependiendo del estado del permiso.
  const titulo = permisoDenegadoDefinitivamente
    ? 'Activa el permiso de cámara'
    : 'Tu foto hace la diferencia';

  const descripcion = permisoDenegadoDefinitivamente
    ? 'El permiso de cámara está bloqueado. Debes habilitarlo desde los ajustes de tu dispositivo.'
    : 'Necesitamos acceder a tu cámara para que puedas tomar una fotografía y mostrar mejor el problema que deseas reportar.';

  // Función que se ejecuta al presionar el botón principal.
  const manejarAccion = async () => {

    // Si el permiso está bloqueado definitivamente,
    // se intenta abrir los ajustes del dispositivo.
    if (permisoDenegadoDefinitivamente) {
      if (permiso?.abrirAjustes) {
        permiso.abrirAjustes();
      } else {
        // Si no se recibió esa función dentro de PermisoNativo,
        // se utiliza la función alternativa recibida por props.
        alAbrirAjustes?.();
      }

      return;
    }

    // Si el permiso no está bloqueado definitivamente,
    // se intenta solicitarlo nuevamente.
    if (permiso?.pedir) {
      try {
        // Activa el estado de carga antes de solicitar el permiso.
        setSolicitando(true);

        // await espera a que termine la solicitud asíncrona.
        await permiso.pedir();
      } finally {
        // Se desactiva el estado de carga al terminar.
        setSolicitando(false);
      }
    }
  };

  // Comprueba si existe una función disponible para ejecutar la acción.
  // Boolean convierte el resultado en true o false.
  const puedeEjecutarAccion = permisoDenegadoDefinitivamente
    ? Boolean(permiso?.abrirAjustes || alAbrirAjustes)
    : Boolean(permiso?.pedir);

  // Utiliza alVolverAlReporte si existe; de lo contrario, usa alVolver.
  const manejarVolver = alVolverAlReporte ?? alVolver;

  return (
    // SafeAreaView evita que el contenido quede debajo de elementos
    // del teléfono como la barra de estado o las áreas de navegación.
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: ColoresCivora.background }}
    >
      {/* ScrollView permite desplazarse si el contenido no cabe en pantalla. */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1">
          {/* Sección superior: icono, título y descripción. */}
          <View className="items-center mt-6">
            <View
              className="h-24 w-24 items-center justify-center rounded-full"
              style={{ backgroundColor: ColoresCivora.surface }}
            >
              <Text className="text-5xl">📷</Text>
            </View>

            {/* El título y la descripción cambian según el estado del permiso. */}
            <Text
              className="mt-6 text-center text-2xl font-bold"
              style={{ color: ColoresCivora.text }}
            >
              {titulo}
            </Text>

            <Text
              className="mt-3 text-center text-base leading-6"
              style={{ color: ColoresCivora.muted }}
            >
              {descripcion}
            </Text>
          </View>

          {/* Tarjeta con instrucciones para habilitar la cámara. */}
          <View
            className="mt-8 rounded-2xl p-5"
            style={{ backgroundColor: ColoresCivora.card }}
          >
            <Text
              className="text-base font-bold"
              style={{ color: ColoresCivora.text }}
            >
              ¿Cómo habilitar el permiso?
            </Text>

            <View className="mt-4 gap-3">
              {/* map recorre el arreglo y crea un Text por cada paso.
                  key identifica cada elemento de la lista para React. */}
              {PASOS_PERMISO_CAMARA.map((paso, index) => (
                <Text
                  key={index}
                  className="text-sm leading-6"
                  style={{ color: ColoresCivora.muted }}
                >
                  {paso}
                </Text>
              ))}
            </View>
          </View>

          {/* Aviso sobre el uso de la cámara y la privacidad. */}
          <View
            className="mt-5 rounded-2xl p-4"
            style={{ backgroundColor: ColoresCivora.surface }}
          >
            <Text
              className="text-sm leading-6"
              style={{ color: ColoresCivora.text }}
            >
              Tu privacidad es importante. La cámara solamente se utiliza
              cuando decides tomar una fotografía para tu reporte.
            </Text>
          </View>
        </View>

        {/* Botones de acción de la pantalla. */}
        <View className="mt-8 gap-3">
          <BotonPrincipal
            // El texto cambia mientras se solicita el permiso
            // o cuando es necesario abrir los ajustes.
            texto={
              solicitando
                ? 'Solicitando permiso...'
                : permisoDenegadoDefinitivamente
                  ? 'Abrir ajustes'
                  : 'Volver a intentar'
            }
            // El botón se deshabilita si no hay una función conectada
            // o mientras se está procesando la solicitud.
            disabled={!puedeEjecutarAccion || solicitando}
            onPress={manejarAccion}
          />

          {/* Botón secundario para regresar al reporte. */}
          <Pressable
            onPress={manejarVolver}
            disabled={!manejarVolver}
            className="items-center rounded-xl py-4"
          >
            <Text
              className="font-semibold"
              style={{
                color: manejarVolver
                  ? ColoresCivora.primary
                  : ColoresCivora.muted,
              }}
            >
              Volver al reporte
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
