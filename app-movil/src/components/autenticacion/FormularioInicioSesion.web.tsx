
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { BotonPrincipal } from '@/components/ui/BotonPrincipal';
import {
  CampoTextoFormulario,
  type ReferenciaCampoTexto,
} from '@/components/ui/CampoTextoFormulario';
import { type OpcionPestana, SelectorPestanas } from '@/components/ui/SelectorPestanas';
import type { DatosInicioSesion, ModoAutenticacion } from '@/types/autenticacion';

interface ErroresFormulario {
  correo?: string;
  contrasena?: string;
}

export interface FormularioInicioSesionProps {
  opcionesModo: OpcionPestana<ModoAutenticacion>[];
  alCambiarModo: (modo: ModoAutenticacion) => void;
  alEnviar?: (datos: DatosInicioSesion) => void;
  enviando?: boolean;
  error?: string | null;
}

export function FormularioInicioSesion({
  opcionesModo,
  alCambiarModo,
  alEnviar,
  enviando = false,
  error = null,
}: FormularioInicioSesionProps) {
  const referenciaContrasena = useRef<ReferenciaCampoTexto>(null);

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState<ErroresFormulario>({});

  const manejarEnvio = () => {
    if (enviando) return;

    const nuevosErrores: ErroresFormulario = {};
    const correoLimpio = correo.trim();

    if (!correoLimpio) {
      nuevosErrores.correo = 'Escribe tu correo';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      nuevosErrores.correo = 'Escribe un correo electrónico válido';
    }

    if (contrasena.length < 6) {
      nuevosErrores.contrasena = 'La contraseña debe tener al menos 6 caracteres';
    }

    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length > 0) return;

    alEnviar?.({ correo: correoLimpio, contrasena });
  };

  return (
    <View className="w-full">
      <SelectorPestanas
        opciones={opcionesModo}
        valorActual="inicioSesion"
        alCambiar={alCambiarModo}
        className="mb-7"
      />

      <View className="gap-5">
        <CampoTextoFormulario
          etiqueta="Correo"
          placeholder="tucorreo@ejemplo.com"
          value={correo}
          error={errores.correo}
          onChangeText={(valor) => {
            setCorreo(valor);
            setErrores((actuales) => ({ ...actuales, correo: undefined }));
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="next"
          onSubmitEditing={() => referenciaContrasena.current?.focus()}
        />

        <CampoTextoFormulario
          ref={referenciaContrasena}
          etiqueta="Contraseña"
          placeholder="••••••••"
          value={contrasena}
          error={errores.contrasena}
          onChangeText={(valor) => {
            setContrasena(valor);
            setErrores((actuales) => ({ ...actuales, contrasena: undefined }));
          }}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="done"
          onSubmitEditing={manejarEnvio}
        />
      </View>

      <View className="mt-8">
        {error ? (
          <Text className="mb-3 text-sm font-semibold text-red-700">
            {error}
          </Text>
        ) : null}

        <BotonPrincipal
          texto={enviando ? 'Entrando…' : 'Entrar'}
          disabled={enviando}
          onPress={manejarEnvio}
        />
      </View>
    </View>
  );
}
