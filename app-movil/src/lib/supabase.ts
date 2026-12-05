/**
 * Cliente de Supabase.
 *
 * Interruptor: EXPO_PUBLIC_USAR_NUBE=true activa la nube. Si falta o es false,
 * la app usa los datos en memoria y el cliente es null (no se conecta a nada).
 */
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

export const USAR_NUBE = process.env.EXPO_PUBLIC_USAR_NUBE === 'true';

/** Ninguna llamada a Supabase espera más que esto (sin Internet o red muy lenta). */
export const TIEMPO_MAXIMO_NUBE_MS = 15000;

/** Texto del error cuando se agota el tiempo; errores.ts lo reconoce para avisar al usuario. */
export const MENSAJE_TIEMPO_AGOTADO = 'Tiempo de espera agotado (15 s)';

/**
 * fetch con tiempo máximo: corta la llamada con AbortController a los 15 s.
 * Respeta la señal que ya traiga la llamada (si alguien la cancela, también se corta).
 * El error se llama AbortError para que Supabase no reintente la consulta.
 */
const fetchConTiempoMaximo: typeof fetch = async (entrada, opciones = {}) => {
  const controlador = new AbortController();
  let seAgotoElTiempo = false;
  const temporizador = setTimeout(() => {
    seAgotoElTiempo = true;
    controlador.abort();
  }, TIEMPO_MAXIMO_NUBE_MS);

  const senalExterna = opciones.signal;
  const alCancelarFuera = () => controlador.abort();
  if (senalExterna?.aborted) controlador.abort();
  else senalExterna?.addEventListener('abort', alCancelarFuera);

  try {
    return await fetch(entrada, { ...opciones, signal: controlador.signal });
  } catch (error) {
    if (seAgotoElTiempo) {
      const errorTiempo = new Error(MENSAJE_TIEMPO_AGOTADO);
      errorTiempo.name = 'AbortError';
      throw errorTiempo;
    }
    throw error;
  } finally {
    clearTimeout(temporizador);
    senalExterna?.removeEventListener('abort', alCancelarFuera);
  }
};

function crearCliente(): SupabaseClient | null {
  if (!USAR_NUBE) return null;

  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const claveAnonima = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !claveAnonima) {
    throw new Error(
      'EXPO_PUBLIC_USAR_NUBE=true, pero faltan EXPO_PUBLIC_SUPABASE_URL o ' +
        'EXPO_PUBLIC_SUPABASE_ANON_KEY en app-movil/.env. Revisa .env.example.'
    );
  }

  // Render de servidor de la web (Node): no hay window ni localStorage. Ahí el
  // cliente no guarda sesión ni toca AsyncStorage (Supabase usa memoria).
  if (Platform.OS === 'web' && typeof window === 'undefined') {
    return createClient(url, claveAnonima, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { fetch: fetchConTiempoMaximo },
    });
  }

  return createClient(url, claveAnonima, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: { fetch: fetchConTiempoMaximo },
  });
}

export const supabase = crearCliente();

// Renueva el token solo mientras la app está en primer plano (recomendación de Supabase para RN).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}

/** Devuelve el cliente o lanza un error claro si se usa sin activar la nube. */
export function obtenerSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('La nube está desactivada (EXPO_PUBLIC_USAR_NUBE no es true).');
  }
  return supabase;
}
