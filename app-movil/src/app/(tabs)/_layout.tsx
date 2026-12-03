import { Redirect, router, Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { ColoresCivora } from '@/constants/coloresCivora';
import { useSesion } from '@/context/SesionContext';
import { USAR_NUBE } from '@/lib/supabase';
import { PANTALLAS_PESTANAS, RUTAS_CIVORA } from '@/types/rutas';

function icono(nombre: SymbolViewProps['name']) {
  return function IconoPestana({ color, size }: { color: ColorValue; size: number }) {
    return <SymbolView name={nombre} size={size} tintColor={color} />;
  };
}

export default function PestanasLayout() {
  const { correo, restaurando } = useSesion();

  // Con la nube: si la sesión venció o se cerró, vuelve al acceso.
  // Mientras se restaura la sesión guardada, correo es null y aún no se sabe si hay sesión.
  if (USAR_NUBE && !restaurando && !correo) {
    return <Redirect href={RUTAS_CIVORA.acceso} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ColoresCivora.primary,
        tabBarInactiveTintColor: ColoresCivora.muted,
        tabBarStyle: { backgroundColor: ColoresCivora.card, borderTopColor: ColoresCivora.border },
        tabBarLabelStyle: { fontWeight: '600' },
      }}>
      <Tabs.Screen
        name={PANTALLAS_PESTANAS.inicio}
        options={{
          title: 'Inicio',
          tabBarIcon: icono({ ios: 'house', android: 'home', web: 'home' }),
        }}
      />
      <Tabs.Screen
        name={PANTALLAS_PESTANAS.reportar}
        options={{
          title: 'Reportar',
          tabBarIcon: icono({ ios: 'plus', android: 'add', web: 'add' }),
        }}
        listeners={{
          // "Reportar" no es una pantalla de pestaña: abre el flujo en la pila.
          tabPress: (evento) => {
            evento.preventDefault();
            router.push(RUTAS_CIVORA.nuevoReporte);
          },
        }}
      />
      <Tabs.Screen
        name={PANTALLAS_PESTANAS.misReportes}
        options={{
          title: 'Mis reportes',
          tabBarIcon: icono({ ios: 'doc.text', android: 'description', web: 'description' }),
        }}
      />
    </Tabs>
  );
}
