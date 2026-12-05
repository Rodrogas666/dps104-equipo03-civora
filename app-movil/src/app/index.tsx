import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ColoresCivora } from '@/constants/coloresCivora';
import { useSesion } from '@/context/SesionContext';
import { PantallaAccesoUsuario } from '@/screens/autenticacion/PantallaAccesoUsuario';
import { MENSAJES_ERROR } from '@/services/errores';

export default function Index() {
  const { sesionVencida } = useSesion();

  // La estructura no cambia con el aviso para no reiniciar el formulario de acceso.
  return (
    <View style={{ flex: 1, backgroundColor: ColoresCivora.background }}>
      {sesionVencida ? (
        <SafeAreaView edges={['top', 'left', 'right']}>
          {/* Mismo estilo que el error del formulario de acceso. */}
          <Text
            accessibilityRole="alert"
            className="mx-6 mt-3 text-sm font-semibold text-red-700">
            {MENSAJES_ERROR.sesionVencida}
          </Text>
        </SafeAreaView>
      ) : null}
      <PantallaAccesoUsuario />
    </View>
  );
}
