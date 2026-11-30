
import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import type { PermisoNativo } from '@/types/permisos';

// Propiedades que puede recibir el componente.
export interface PermisoUbicacionDenegadoProps {
  permiso?: PermisoNativo;
  alVolver?: () => void;
  alEscribirManualmente?: () => void;
  alAbrirAjustes?: () => void;
}

// Arreglo con las instrucciones para activar la ubicación.
const PASOS_PERMISO_UBICACION = [
  '1. Abre los ajustes de tu dispositivo.',
  '2. Busca la aplicación Cívora.',
  '3. Activa el permiso para utilizar la ubicación.',
];

export function PermisoUbicacionDenegado({
  permiso,
  alVolver,
  alEscribirManualmente,
  alAbrirAjustes,
}: PermisoUbicacionDenegadoProps) {

  // Estado que indica si se está solicitando el permiso.
  const [solicitando, setSolicitando] = useState(false);

  // Comprueba si el permiso fue bloqueado definitivamente.
  const permisoDenegadoDefinitivamente =
    permiso?.estado === 'negado-definitivo';

  // Cambia el contenido de la pantalla según el estado del permiso.
  const titulo = permisoDenegadoDefinitivamente
    ? 'Activa el permiso de ubicación'
    : 'Tu ubicación ayuda a llegar más rápido.';

  const descripcion = permisoDenegadoDefinitivamente
    ? 'El permiso de ubicación está bloqueado. Debes habilitarlo desde los ajustes de tu dispositivo.'
    : 'El acceso a la ubicación está desactivado. Actívalo para marcar dónde está el problema.';

  // Función que controla el botón principal.
  const manejarAccion = async () => {

    // Si el permiso está bloqueado definitivamente, se abre ajustes.
    if (permisoDenegadoDefinitivamente) {
      if (permiso?.abrirAjustes) {
        permiso.abrirAjustes();
      } else {
        // Alternativa si no se recibió la función dentro de permiso.
        alAbrirAjustes?.();
      }

      return;
    }

    // Si no existe la función pedir, termina la ejecución.
    if (!permiso?.pedir) return;

    try {
      setSolicitando(true);

      // Espera la respuesta de la solicitud del permiso.
      await permiso.pedir();
    } finally {
      // Finaliza el estado de carga.
      setSolicitando(false);
    }
  };

  // Comprueba si existe una función para ejecutar la acción.
  const puedeEjecutarAccion = permisoDenegadoDefinitivamente
    ? Boolean(permiso?.abrirAjustes || alAbrirAjustes)
    : Boolean(permiso?.pedir);

  return (
    <View className="flex-1 bg-civora-bg">

      {/* Barra superior web con botón para regresar. */}
      <View className="border-b border-civora-border bg-civora-card px-5 py-3.5 md:px-8">
        <View className="mx-auto w-full max-w-xl flex-row items-center gap-2">
          <Pressable
            onPress={alVolver}
            disabled={!alVolver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            className="h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-civora-surface"
          >
            {/* Icono de flecha hacia atrás. */}
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={22}
              tintColor={ColoresCivora.text}
            />
          </Pressable>

          <Text className="text-xl font-bold text-civora-text">
            Acceso a la ubicación
          </Text>
        </View>
      </View>

      {/* Contenido desplazable y centrado en la ventana web. */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="mx-auto w-full max-w-xl flex-grow justify-center px-5 py-8 md:px-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-3xl border border-civora-border bg-civora-card p-6 shadow-sm md:p-8">

          {/* Icono que representa la ubicación. */}
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-civora-accent">
            <SymbolView
              name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
              size={28}
              tintColor={ColoresCivora.primary}
            />
          </View>

          {/* Título y descripción dinámicos. */}
          <Text
            role="heading"
            aria-level={1}
            className="mt-5 text-2xl font-bold leading-8 tracking-tight text-civora-text md:text-[28px] md:leading-9"
          >
            {titulo}
          </Text>

          <Text className="mt-2.5 text-sm leading-5 text-civora-muted">
            {descripcion}
          </Text>

          {/* Tarjeta con las instrucciones para habilitar el permiso. */}
          <View className="mt-6 rounded-2xl border border-civora-border bg-civora-bg p-5">
            <Text className="text-sm font-bold text-civora-text">
              {permisoDenegadoDefinitivamente
                ? 'Activa el permiso en tu dispositivo'
                : '¿Cómo habilitar el permiso?'}
            </Text>

            <View className="mt-3 gap-2.5">
              {/* map genera un elemento Text por cada instrucción. */}
              {PASOS_PERMISO_UBICACION.map((paso) => (
                <Text
                  key={paso}
                  className="text-xs leading-5 text-civora-muted"
                >
                  {paso}
                </Text>
              ))}
            </View>
          </View>

          {/* Aviso de privacidad. */}
          <View className="mt-4 flex-row items-center gap-3 rounded-2xl bg-civora-surface px-4 py-3.5">
            <SymbolView
              name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
              size={20}
              tintColor={ColoresCivora.primary}
            />

            <Text className="flex-1 text-xs font-medium leading-4 text-civora-primary">
              La ubicación solo se utiliza cuando creas un reporte.
            </Text>
          </View>

          {/* Explica que existe una alternativa manual. */}
          <View className="mt-5 flex-row items-start gap-2.5 px-1">
            <View className="mt-0.5">
              <SymbolView
                name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
                size={18}
                tintColor={ColoresCivora.primary}
              />
            </View>

            <View className="flex-1">
              <Text className="text-xs font-bold text-civora-text">
                ¿Prefieres no activarla?
              </Text>

              <Text className="mt-0.5 text-xs leading-4 text-civora-muted">
                Puedes escribir tu dirección manualmente.
              </Text>
            </View>
          </View>

          {/* Acciones de la pantalla. */}
          <View className="mt-7 gap-3 sm:flex-row">

            {/* Botón para utilizar la alternativa de ubicación manual. */}
            <Pressable
              onPress={alEscribirManualmente}
              // Se deshabilita cuando el componente padre no envía la función.
              disabled={!alEscribirManualmente}
              accessibilityRole="button"
              className="w-full cursor-pointer items-center justify-center rounded-2xl border border-civora-border bg-civora-card py-4 hover:bg-civora-bg active:bg-civora-surface sm:flex-1"
            >
              <Text className="text-sm font-bold text-civora-text">
                Escribir manualmente
              </Text>
            </Pressable>

            {/* Botón principal para solicitar permiso o abrir ajustes. */}
            <View className="w-full sm:flex-1">
              <BotonPrincipal
                texto={
                  solicitando
                    ? 'Solicitando permiso...'
                    : permisoDenegadoDefinitivamente
                      ? 'Abrir ajustes'
                      : 'Volver a intentar'
                }
                onPress={manejarAccion}
                disabled={!puedeEjecutarAccion || solicitando}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
