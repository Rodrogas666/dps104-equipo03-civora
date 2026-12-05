
import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import type { PermisoNativo } from '@/types/permisos';

// Propiedades que puede recibir este componente desde su pantalla padre.
export interface PermisoUbicacionDenegadoProps {
  permiso?: PermisoNativo;
  alVolver?: () => void;
  alEscribirManualmente?: () => void;
  alAbrirAjustes?: () => void;
}

// Instrucciones para habilitar el permiso de ubicación.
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

  // Obtiene el espacio seguro inferior y otros espacios del dispositivo.
  const insets = useSafeAreaInsets();

  // Controla si se está realizando una solicitud del permiso.
  const [solicitando, setSolicitando] = useState(false);

  // Comprueba si el usuario bloqueó definitivamente el permiso.
  const permisoDenegadoDefinitivamente =
    permiso?.estado === 'negado-definitivo';

  // Cambia el título y la descripción dependiendo del estado.
  const titulo = permisoDenegadoDefinitivamente
    ? 'Activa el permiso de ubicación'
    : 'Tu ubicación ayuda a llegar más rápido.';

  const descripcion = permisoDenegadoDefinitivamente
    ? 'El permiso de ubicación está bloqueado. Debes habilitarlo desde los ajustes de tu dispositivo.'
    : 'El acceso a la ubicación está desactivado. Actívalo para marcar dónde está el problema.';

  // Controla la acción del botón principal.
  const manejarAccion = async () => {

    // Si el permiso está bloqueado definitivamente, se intenta abrir ajustes.
    if (permisoDenegadoDefinitivamente) {
      if (permiso?.abrirAjustes) {
        permiso.abrirAjustes();
      } else {
        // Función alternativa si no se recibió abrirAjustes dentro del permiso.
        alAbrirAjustes?.();
      }

      return;
    }

    // Si no existe la función pedir, no hay nada que ejecutar.
    if (!permiso?.pedir) return;

    try {
      // Activa el estado de carga.
      setSolicitando(true);

      // Espera a que termine la solicitud asíncrona del permiso.
      await permiso.pedir();
    } finally {
      // Desactiva el estado de carga al finalizar.
      setSolicitando(false);
    }
  };

  // Determina si el botón principal tiene una acción disponible.
  const puedeEjecutarAccion = permisoDenegadoDefinitivamente
    ? Boolean(permiso?.abrirAjustes || alAbrirAjustes)
    : Boolean(permiso?.pedir);

  return (
    // SafeAreaView mantiene el contenido dentro de las áreas seguras.
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: ColoresCivora.background }}
    >
      <View className="flex-1">

        {/* Barra superior con botón para regresar. */}
        <View className="flex-row items-center gap-2 px-4 pb-2 pt-3">
          <Pressable
            onPress={alVolver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            className="h-10 w-10 items-center justify-center rounded-full active:bg-civora-surface"
          >
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={22}
              tintColor={ColoresCivora.text}
            />
          </Pressable>

          <Text className="text-base font-bold text-civora-text">
            Acceso a la ubicación
          </Text>
        </View>

        {/* ScrollView permite desplazar el contenido si no cabe en pantalla. */}
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-5 pb-6 pt-5"
          showsVerticalScrollIndicator={false}
        >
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
            className="mt-5 text-[28px] font-bold leading-9 tracking-tight text-civora-text"
          >
            {titulo}
          </Text>

          <Text className="mt-3 text-sm leading-5 text-civora-muted">
            {descripcion}
          </Text>

          {/* Tarjeta con los pasos para habilitar la ubicación. */}
          <View className="mt-6 rounded-2xl border border-civora-border bg-civora-card p-5">
            <Text className="text-sm font-bold text-civora-text">
              {permisoDenegadoDefinitivamente
                ? 'Activa el permiso en tu dispositivo'
                : '¿Cómo habilitar el permiso?'}
            </Text>

            <View className="mt-3 gap-2.5">
              {/* Recorre el arreglo y muestra cada instrucción. */}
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

          {/* Aviso sobre el uso de la ubicación. */}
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

          {/* Explica que existe una alternativa si el usuario no desea activar GPS. */}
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

          {/* Botón para elegir la alternativa manual.
              Solo funciona si el componente padre proporciona la función. */}
          <View className="flex-1" />

          <Pressable
            onPress={alEscribirManualmente}
            disabled={!alEscribirManualmente}
            accessibilityRole="button"
            className="mt-8 w-full items-center justify-center rounded-2xl border border-civora-border bg-civora-card py-4 active:bg-civora-surface"
          >
            <Text className="text-sm font-bold text-civora-text">
              Escribir manualmente
            </Text>
          </Pressable>
        </ScrollView>

        {/* Botón principal separado del ScrollView para mantenerlo abajo. */}
        <View
          className="border-t border-civora-border/60 bg-civora-card px-5 pt-3.5"
          // Math.max garantiza un espacio inferior mínimo de 16.
          // Si el dispositivo necesita más espacio, utiliza el valor de insets.bottom.
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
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
    </SafeAreaView>
  );
}
