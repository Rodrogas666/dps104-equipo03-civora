import { SymbolView } from 'expo-symbols';
import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { ColoresCivora } from '@/constants/coloresCivora';

export type ReferenciaCampoTexto = ComponentRef<typeof TextInput>;

interface CampoTextoFormularioProps extends TextInputProps {
  ref?: Ref<ReferenciaCampoTexto>;
  etiqueta: string;
  error?: string;
  containerClassName?: string;
}

export function CampoTextoFormulario({
  ref,
  etiqueta,
  error,
  containerClassName = '',
  className = '',
  secureTextEntry,
  ...props
}: CampoTextoFormularioProps) {
  const [visible, setVisible] = useState(false);
  const esContrasena = Boolean(secureTextEntry);

  return (
    <View className={`w-full ${containerClassName}`}>
      <Text className="mb-1.5 text-sm font-semibold text-civora-text">{etiqueta}</Text>
      <View className="relative w-full justify-center">
        <TextInput
          ref={ref}
          placeholderTextColor={ColoresCivora.placeholder}
          className={`w-full rounded-2xl border bg-civora-card px-4 py-3.5 text-base text-civora-text outline-none focus:border-civora-primary ${
            error ? 'border-red-500' : 'border-civora-border'
          } ${esContrasena ? 'pr-12' : ''} ${className}`}
          {...props}
          secureTextEntry={esContrasena ? !visible : secureTextEntry}
        />
        {esContrasena ? (
          <Pressable
            onPress={() => setVisible((actual) => !actual)}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="absolute right-4">
            <SymbolView
              name={
                visible
                  ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' }
                  : { ios: 'eye', android: 'visibility', web: 'visibility' }
              }
              size={20}
              tintColor={ColoresCivora.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text className="mt-1.5 text-xs text-red-600">{error}</Text> : null}
    </View>
  );
}
