
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import { ColoresCivora } from '@/constants/coloresCivora';
import type { PermisoNativo } from '@/types/permisos';

// Propiedades que recibe el componente desde su pantalla padre.
export interface PermisoCamaraDenegadoProps {
  permiso?: PermisoNativo;
  alVolver?: () => void;
  alVolverAlReporte?: () => void;
  alAbrirAjustes?: () => void;
}

// Instrucciones que se muestran al usuario.
const PASOS_PERMISO_CAMARA = [
  '1. Abre los ajustes de tu dispositivo.',
  '2. Busca la aplicación Cívora.',
  '3. Activa el permiso para utilizar la cámara.',
];

export function PermisoCamaraDenegado({
  permiso,
  alVolver,
  alVolverAlReporte,
  alAbrirAjustes,
}: PermisoCamaraDenegadoProps) {

  // Estado que controla si se está solicitando el permiso.
  const [solicitando, setSolicitando] = useState(false);

  // Si no se proporciona un estado, se considera que está negado.
  const estado = permiso?.estado ?? 'negado';

  // Identifica si el usuario bloqueó definitivamente el permiso.
  const permisoDenegadoDefinitivamente =
    estado === 'negado-definitivo';

  // Textos dinámicos dependiendo del estado del permiso.
  const titulo = permisoDenegadoDefinitivamente
    ? 'Activa el permiso de cámara'
    : 'Tu foto hace la diferencia.';

  const descripcion = permisoDenegadoDefinitivamente
    ? 'El permiso de cámara está bloqueado. Debes habilitarlo desde los ajustes de tu dispositivo.'
    : 'El acceso a la cámara está desactivado. Actívalo para adjuntar evidencia del problema.';

  // Controla la acción del botón principal.
  const manejarAccion = async () => {

    // Si el permiso está bloqueado, se intenta abrir los ajustes.
    if (permisoDenegadoDefinitivamente) {
      if (permiso?.abrirAjustes) {
        permiso.abrirAjustes();
      } else {
        alAbrirAjustes?.();
      }

      return;
    }

    // Si no está bloqueado definitivamente, se intenta solicitarlo otra vez.
    if (!permiso?.pedir) return;

    try {
      setSolicitando(true);
      await permiso.pedir();
    } finally {
      // Se restablece el estado de carga al finalizar la solicitud.
      setSolicitando(false);
    }
  };

  // Evita que el botón se pueda utilizar si no tiene una acción conectada.
  const puedeEjecutarAccion = permisoDenegadoDefinitivamente
    ? Boolean(permiso?.abrirAjustes || alAbrirAjustes)
    : Boolean(permiso?.pedir);

  // Prioriza volver al reporte mediante alVolverAlReporte.
  // Si no existe, utiliza alVolver.
  const manejarVolver = alVolverAlReporte ?? alVolver;

  return (
    <View className="flex-1 bg-civora-bg">
      {/* Barra superior de navegación web. */}
      <View className="border-b border-civora-border bg-civora-card px-5 py-3.5 md:px-8">
        <View className="mx-auto w-full max-w-xl flex-row items-center gap-2">
          <Pressable
            onPress={alVolver}
            disabled={!alVolver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            className="h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-civora-surface"
          >
            {/* Icono de flecha para regresar. */}
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={22}
              tintColor={ColoresCivora.text}
            />
          </Pressable>

          <Text className="text-xl font-bold text-civora-text">
            Acceso a la cámara
          </Text>
        </View>
      </View>

      {/* Área desplazable que contiene la información de la pantalla. */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="mx-auto w-full max-w-xl flex-grow justify-center px-5 py-8 md:px-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-3xl border border-civora-border bg-civora-card p-6 shadow-sm md:p-8">

          {/* Icono de cámara. SymbolView permite usar iconos del sistema. */}
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-civora-accent">
            <SymbolView
              name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }}
              size={28}
              tintColor={ColoresCivora.primary}
            />
          </View>

          {/* Título y descripción según el estado del permiso. */}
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

          {/* Tarjeta de instrucciones para activar el permiso. */}
          <View className="mt-6 rounded-2xl border border-civora-border bg-civora-bg p-5">
            <Text className="text-sm font-bold text-civora-text">
              {permisoDenegadoDefinitivamente
                ? 'Activa el permiso en tu dispositivo'
                : '¿Cómo habilitar el permiso?'}
            </Text>

            <View className="mt-3 gap-2.5">
              {/* Recorre los pasos y genera un elemento de texto por cada uno. */}
              {PASOS_PERMISO_CAMARA.map((paso) => (
                <Text
                  key={paso}
                  className="text-xs leading-5 text-civora-muted"
                >
                  {paso}
                </Text>
              ))}
            </View>
          </View>

          {/* Aviso sobre privacidad. */}
          <View className="mt-4 flex-row items-center gap-3 rounded-2xl bg-civora-surface px-4 py-3.5">
            <SymbolView
              name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
              size={20}
              tintColor={ColoresCivora.primary}
            />

            <Text className="flex-1 text-xs font-medium leading-4 text-civora-primary">
              La cámara solo se usa cuando decides tomar una fotografía.
            </Text>
          </View>

          {/* Nota que recuerda que la ubicación también puede confirmarse manualmente. */}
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
                ¿También denegaste la ubicación?
              </Text>

              <Text className="mt-0.5 text-xs leading-4 text-civora-muted">
                Puedes confirmar manualmente la dirección del problema.
              </Text>
            </View>
          </View>

          {/* Acciones disponibles para el usuario. */}
          <View className="mt-7 gap-3 sm:flex-row">

            {/* Regresa al reporte si la función correspondiente fue recibida. */}
            <Pressable
              onPress={manejarVolver}
              disabled={!manejarVolver}
              accessibilityRole="button"
              className="w-full cursor-pointer items-center justify-center rounded-2xl border border-civora-border bg-civora-card py-4 hover:bg-civora-bg active:bg-civora-surface sm:flex-1"
            >
              <Text className="text-sm font-bold text-civora-text">
                Volver al reporte
              </Text>
            </Pressable>

            {/* Botón principal: reintenta o abre ajustes según el estado. */}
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
